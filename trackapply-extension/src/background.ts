// ==============================================================================
// TrackApply Extension - Service Worker (background.ts)
// ==============================================================================
// Responsável por:
// 1. Gerenciar o token de sessão JWT em chrome.storage.local
// 2. Comunicar-se com a Edge Function capture-job do Supabase
// 3. Tratar expiração de token e disparar refresh automático de sessão
// 4. Verificar se a vaga visível já foi capturada no Kanban do usuário
// ==============================================================================

import type { SessionData, ExtensionMessage, JobCapturePayload, CaptureResult } from './types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'http://127.0.0.1:54321';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

const STORAGE_SESSION_KEY = 'trackapply_session';

/** Tempo máximo de espera por requisições de rede rápidas */
const FETCH_TIMEOUT_MS = 8000;
/** Tempo máximo para Edge Functions com cold start / gravação de múltiplas skills */
const CAPTURE_TIMEOUT_MS = 20000;

async function fetchWithTimeout(input: string, init: RequestInit = {}, timeoutMs = FETCH_TIMEOUT_MS): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(input, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Lê a sessão salva no chrome.storage.local
 */
async function getSession(): Promise<SessionData | null> {
  const data = await chrome.storage.local.get(STORAGE_SESSION_KEY);
  return (data[STORAGE_SESSION_KEY] as SessionData) || null;
}

/**
 * Salva a sessão no chrome.storage.local
 */
async function saveSession(session: SessionData): Promise<void> {
  await chrome.storage.local.set({ [STORAGE_SESSION_KEY]: session });
}

/**
 * Remove a sessão (logout)
 */
async function clearSession(): Promise<void> {
  await chrome.storage.local.remove(STORAGE_SESSION_KEY);
}

/**
 * Tenta atualizar o token de acesso caso esteja expirado usando o refresh_token
 */
let lastRefreshRejected = false;

async function refreshAccessToken(refreshToken: string): Promise<SessionData | null> {
  lastRefreshRejected = false;
  try {
    const res = await fetchWithTimeout(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });

    if (!res.ok) {
      console.warn('[TrackApply Background] Falha ao renovar token:', res.status);
      // 400/401/403 = refresh token inválido/revogado; demais = falha transitória
      lastRefreshRejected = res.status >= 400 && res.status < 500 && res.status !== 408 && res.status !== 429;
      return null;
    }

    const data = await res.json();
    if (!data.access_token) return null;

    const currentSession = await getSession();
    const newSession: SessionData = {
      access_token: data.access_token,
      refresh_token: data.refresh_token || refreshToken,
      user: currentSession?.user || {
        id: data.user?.id || '',
        email: data.user?.email || '',
        name: data.user?.user_metadata?.name,
      },
      expires_at: data.expires_at || Math.floor(Date.now() / 1000) + (data.expires_in || 3600),
    };

    await saveSession(newSession);
    return newSession;
  } catch (err) {
    console.error('[TrackApply Background] Erro na requisição de refresh:', err);
    return null;
  }
}

/**
 * Retorna um access_token válido, renovando se necessário
 */
async function getValidAccessToken(): Promise<string | null> {
  const session = await getSession();
  if (!session || !session.access_token) return null;

  const now = Math.floor(Date.now() / 1000);
  if (session.expires_at && session.expires_at < now + 60) {
    if (session.refresh_token) {
      const refreshed = await refreshAccessToken(session.refresh_token);
      if (refreshed) return refreshed.access_token;
      // Só descarta a sessão se o servidor rejeitou o refresh token;
      // em falha de rede/timeout mantém a sessão para tentar depois.
      if (lastRefreshRejected) await clearSession();
      return null;
    }
    await clearSession();
    return null;
  }

  return session.access_token;
}

/**
 * Verifica se uma vaga (por job_url canônica) já existe no Kanban do usuário logado
 */
async function checkJobCaptured(jobUrl: string): Promise<{
  authenticated: boolean;
  isCaptured: boolean;
  applicationId?: string;
}> {
  const accessToken = await getValidAccessToken();
  if (!accessToken) {
    return { authenticated: false, isCaptured: false };
  }

  try {
    // 1. Consultar se a vaga existe na tabela jobs pelo job_url
    const cleanUrl = jobUrl.trim();
    const jobRes = await fetchWithTimeout(
      `${SUPABASE_URL}/rest/v1/jobs?job_url=eq.${encodeURIComponent(cleanUrl)}&select=id`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (jobRes.status === 401) {
      await clearSession();
      return { authenticated: false, isCaptured: false };
    }

    if (!jobRes.ok) return { authenticated: true, isCaptured: false };
    const jobs = await jobRes.json();
    if (!Array.isArray(jobs) || jobs.length === 0) {
      return { authenticated: true, isCaptured: false };
    }

    const jobId = jobs[0].id;

    // 2. Verificar se o usuário já possui uma application para esse jobId (filtrado por RLS)
    const appRes = await fetchWithTimeout(
      `${SUPABASE_URL}/rest/v1/applications?job_id=eq.${encodeURIComponent(jobId)}&select=id`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (appRes.status === 401) {
      await clearSession();
      return { authenticated: false, isCaptured: false };
    }

    if (!appRes.ok) return { authenticated: true, isCaptured: false };
    const apps = await appRes.json();
    if (Array.isArray(apps) && apps.length > 0) {
      return {
        authenticated: true,
        isCaptured: true,
        applicationId: apps[0].id,
      };
    }

    return { authenticated: true, isCaptured: false };
  } catch (err) {
    console.error('[TrackApply Background] Erro ao checar vaga capturada:', err);
    return { authenticated: true, isCaptured: false };
  }
}

/**
 * Envia a vaga para a Edge Function capture-job
 */
async function captureJob(payload: JobCapturePayload): Promise<CaptureResult> {
  let accessToken = await getValidAccessToken();
  if (!accessToken) {
    return {
      success: false,
      error: 'Sessão expirada. Clique no ícone do TrackApply e faça login em /extension-auth para conectar.',
    };
  }

  try {
    let res = await fetchWithTimeout(
      `${SUPABASE_URL}/functions/v1/capture-job`,
      {
        method: 'POST',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      },
      CAPTURE_TIMEOUT_MS
    );

    // Se retornar 401, tentar renovar token 1 vez e repetir
    if (res.status === 401) {
      const session = await getSession();
      if (session?.refresh_token) {
        const refreshed = await refreshAccessToken(session.refresh_token);
        if (refreshed) {
          accessToken = refreshed.access_token;
          res = await fetchWithTimeout(
            `${SUPABASE_URL}/functions/v1/capture-job`,
            {
              method: 'POST',
              headers: {
                apikey: SUPABASE_ANON_KEY,
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(payload),
            },
            CAPTURE_TIMEOUT_MS
          );
        } else {
          await clearSession();
          return {
            success: false,
            error: 'Sessão expirada ou token inválido. Clique no ícone do TrackApply para fazer login novamente.',
          };
        }
      } else {
        await clearSession();
        return {
          success: false,
          error: 'Sessão expirada ou token inválido. Clique no ícone do TrackApply para fazer login novamente.',
        };
      }
    }

    const data = await res.json();
    if (!res.ok) {
      if (res.status === 401 || data.error === 'Invalid JWT' || data.message === 'Invalid JWT') {
        await clearSession();
        return {
          success: false,
          error: 'Sessão expirada ou token inválido. Clique no ícone do TrackApply para fazer login novamente.',
        };
      }
      return {
        success: false,
        error: data.error || data.message || 'Erro ao salvar vaga no servidor.',
      };
    }

    return {
      success: true,
      job: data.job,
      application: data.application,
      is_new: data.is_new ?? true,
      message: data.message,
    };
  } catch (err) {
    const isTimeout = err instanceof DOMException && err.name === 'AbortError';
    console.warn(
      '[TrackApply Background] Falha na requisição capture-job:',
      isTimeout ? 'timeout (AbortError)' : String(err)
    );
    return {
      success: false,
      error: isTimeout
        ? 'Tempo esgotado ao salvar a vaga (servidor demorou para responder). Tente novamente.'
        : 'Erro de conexão ao tentar salvar a vaga.',
    };
  }
}

async function syncUserSkills(skills: string[]): Promise<CaptureResult> {
  const token = await getValidAccessToken();
  if (!token) {
    return { success: false, error: 'Sessão expirada. Clique no ícone da extensão para fazer login.' };
  }

  try {
    const res = await fetchWithTimeout(
      `${SUPABASE_URL}/functions/v1/sync-user-skills`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          apikey: SUPABASE_ANON_KEY,
        },
        body: JSON.stringify({ skills }),
      },
      CAPTURE_TIMEOUT_MS
    );

    if (res.status === 401) {
      await clearSession();
      return { success: false, error: 'Sessão expirada ou token inválido. Clique no ícone da extensão para fazer login.' };
    }

    const data = await res.json();
    if (!res.ok) {
      if (data.error === 'Invalid JWT' || data.message === 'Invalid JWT') {
        await clearSession();
        return { success: false, error: 'Sessão expirada ou token inválido. Clique no ícone da extensão para fazer login.' };
      }
      return { success: false, error: data.error || 'Erro ao sincronizar skills.' };
    }

    return {
      success: true,
      message: `${data.count || skills.length} skills sincronizadas com sucesso.`,
    };
  } catch (err) {
    console.error('[TrackApply Background] Erro em syncUserSkills:', err);
    return { success: false, error: 'Erro de conexão.' };
  }
}

// Listener de mensagens vindas do content script ou popup
chrome.runtime.onMessage.addListener((message: ExtensionMessage, _sender, sendResponse) => {
  if (message.action === 'SAVE_SESSION') {
    saveSession(message.session)
      .then(() => sendResponse({ success: true }))
      .catch((err) => sendResponse({ success: false, error: String(err) }));
    return true; // async sendResponse
  }

  if (message.action === 'GET_AUTH_STATUS') {
    getSession()
      .then(async (session) => {
        if (!session || !session.access_token) {
          sendResponse({ authenticated: false, user: null });
          return;
        }
        // Tenta validar/renovar o token. Em falha de rede/timeout mantém a sessão
        // (o usuário continua "conectado"); só desconecta se o servidor rejeitar.
        const validToken = await getValidAccessToken();
        if (!validToken && !(await getSession())) {
          sendResponse({ authenticated: false, user: null });
          return;
        }
        sendResponse({ authenticated: true, user: session.user });
      })
      .catch(() => sendResponse({ authenticated: false, user: null }));
    return true;
  }

  if (message.action === 'LOGOUT') {
    clearSession()
      .then(() => sendResponse({ success: true }))
      .catch((err) => sendResponse({ success: false, error: String(err) }));
    return true;
  }

  if (message.action === 'CHECK_JOB_CAPTURED') {
    checkJobCaptured(message.job_url)
      .then((result) => sendResponse(result))
      .catch(() => sendResponse({ authenticated: false, isCaptured: false }));
    return true;
  }

  if (message.action === 'CAPTURE_JOB') {
    captureJob(message.payload)
      .then((result) => sendResponse(result))
      .catch((err) => sendResponse({ success: false, error: String(err) }));
    return true;
  }

  if (message.action === 'SYNC_USER_SKILLS') {
    syncUserSkills(message.skills)
      .then((result) => sendResponse(result))
      .catch((err) => sendResponse({ success: false, error: String(err) }));
    return true;
  }

  return false;
});
