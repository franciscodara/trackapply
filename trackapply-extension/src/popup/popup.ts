// ==============================================================================
// TrackApply Extension - Popup Lógica (popup.ts)
// ==============================================================================

const WEB_APP_URL = import.meta.env.VITE_WEB_APP_URL || 'http://localhost:5173';

// Preenche o badge de versão dinamicamente a partir do manifest
const versionBadge = document.getElementById('badge-version');
if (versionBadge) {
  const { version } = chrome.runtime.getManifest();
  versionBadge.textContent = `v${version}`;
}

function showView(viewId: 'view-loading' | 'view-logged-out' | 'view-logged-in') {
  document.querySelectorAll('.state-view').forEach((el) => {
    el.classList.remove('active');
  });
  const activeEl = document.getElementById(viewId);
  if (activeEl) {
    activeEl.classList.add('active');
  }
}

/** sendMessage com timeout e 1 nova tentativa (service worker pode estar iniciando) */
async function getAuthStatus(): Promise<{ authenticated?: boolean; user?: { email?: string; name?: string } } | undefined> {
  const attempt = () =>
    Promise.race([
      chrome.runtime.sendMessage({ action: 'GET_AUTH_STATUS' }),
      new Promise<undefined>((_, reject) => setTimeout(() => reject(new Error('timeout')), 2500)),
    ]);

  try {
    return await attempt();
  } catch (err) {
    console.warn('Primeira tentativa de GET_AUTH_STATUS falhou, tentando novamente:', err);
    return await attempt();
  }
}

let popupInitialized = false;

async function initPopup() {
  if (popupInitialized) return;
  popupInitialized = true;
  showView('view-loading');

  try {
    const res = await getAuthStatus();

    if (res && res.authenticated && res.user) {
      const emailEl = document.getElementById('user-email');
      const avatarEl = document.getElementById('user-avatar');

      if (emailEl) {
        emailEl.textContent = res.user.email || 'Usuário Autenticado';
      }
      if (avatarEl) {
        const firstLetter = (res.user.name || res.user.email || 'U').charAt(0).toUpperCase();
        avatarEl.textContent = firstLetter;
      }

      showView('view-logged-in');
    } else {
      showView('view-logged-out');
    }
  } catch (err) {
    console.error('Erro ao verificar status na extensão:', err);
    // Service worker não respondeu: mostra o erro em vez de fingir que está deslogado
    const desc = document.querySelector('#view-logged-out .desc');
    if (desc) {
      desc.textContent =
        'A extensão não respondeu. Recarregue-a em chrome://extensions ou reinstale a versão mais recente.';
    }
    showView('view-logged-out');
  }
}

// Botão de Login - Abre /extension-auth no app web
const btnLogin = document.getElementById('btn-login');
if (btnLogin) {
  btnLogin.addEventListener('click', () => {
    const authUrl = `${WEB_APP_URL}/extension-auth`;
    chrome.tabs.create({ url: authUrl });
  });
}

// Botão de Abrir Kanban
const btnOpenKanban = document.getElementById('btn-open-kanban');
if (btnOpenKanban) {
  btnOpenKanban.addEventListener('click', () => {
    chrome.tabs.create({ url: WEB_APP_URL });
  });
}

// Botão de Logout
const btnLogout = document.getElementById('btn-logout');
if (btnLogout) {
  btnLogout.addEventListener('click', async () => {
    try {
      await chrome.runtime.sendMessage({ action: 'LOGOUT' });
      showView('view-logged-out');
    } catch (err) {
      console.error('Erro ao deslogar:', err);
    }
  });
}

document.addEventListener('DOMContentLoaded', initPopup);
initPopup();
