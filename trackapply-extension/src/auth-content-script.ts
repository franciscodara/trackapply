// ==============================================================================
// TrackApply Extension - Auth Content Script
// Injetado na rota /extension-auth do web app para receber o token pós-login
// ==============================================================================

import type { SessionData } from './types';

console.info('[TrackApply Extension] Auth Content Script carregado em', window.location.href);

// Escuta a mensagem enviada por window.postMessage na página /extension-auth
window.addEventListener('message', async (event) => {
  // Apenas processa mensagens da mesma janela
  if (event.source !== window || !event.data) return;

  if (event.data.type === 'TRACKAPPLY_AUTH_TOKEN' && event.data.session) {
    const rawSession = event.data.session;
    if (!rawSession.access_token) return;

    const sessionData: SessionData = {
      access_token: rawSession.access_token,
      refresh_token: rawSession.refresh_token || '',
      user: {
        id: rawSession.user?.id || '',
        email: rawSession.user?.email || '',
        name: rawSession.user?.user_metadata?.name || rawSession.user?.name,
      },
      expires_at: rawSession.expires_at || Math.floor(Date.now() / 1000) + 3600,
    };

    if (!chrome.runtime?.id) return;

    try {
      const res = await chrome.runtime.sendMessage({
        action: 'SAVE_SESSION',
        session: sessionData,
      });
      const ok = !!res?.success;
      window.postMessage({ type: 'TRACKAPPLY_AUTH_ACK', success: ok, error: res?.error }, '*');
      if (ok) console.info('[TrackApply Extension] Sessão salva com sucesso no Service Worker!');
      else console.error('[TrackApply Extension] Service Worker não confirmou o salvamento:', res);
    } catch (err: any) {
      const errMsg = String(err?.message || err || '');
      if (!errMsg.includes('Extension context invalidated') && !errMsg.includes('context invalidated')) {
        console.error('[TrackApply Extension] Erro ao enviar sessão para o Service Worker:', err);
      }
    }
  }
});
