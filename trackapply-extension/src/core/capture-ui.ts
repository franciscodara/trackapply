// ==============================================================================
// TrackApply Extension - Controlador genérico de UI e observação SPA
// ==============================================================================
// Responsável por:
// 1. Respeitar páginas de bloqueio/desafio (ex.: Cloudflare) sem tocar no DOM
// 2. Renderizar botão inline + flutuante e toasts de feedback
// 3. Checar duplicidade no backend via Service Worker
// 4. Observar navegação SPA (MutationObserver + popstate/hashchange/href)
// ==============================================================================

import type { JobSiteAdapter } from './adapter';

const BUTTON_CONTAINER_ID = 'trackapply-btn-container';
const TOAST_CONTAINER_ID = 'trackapply-toast-container';
const FLOATING_BTN_ID = 'trackapply-floating-capture-btn';

type ButtonState = 'loading' | 'already_added' | 'add' | 'capturing';

export interface CaptureController {
  start(): void;
  stop(): void;
}

export function createCaptureController(adapter: JobSiteAdapter): CaptureController {
  let currentJobUrl: string | null = null;
  let renderedJobUrl: string | null = null;
  let lastKnownState: ButtonState = 'add';
  let lastInlineDoc: Document | null = null;
  let isCheckingStatus = false;
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;
  let hrefPollTimer: ReturnType<typeof setInterval> | null = null;
  let lastHref = window.location.href;
  let observer: MutationObserver | null = null;

  function findInlineContainer(): HTMLElement | null {
    const inMain = document.getElementById(BUTTON_CONTAINER_ID);
    if (inMain) return inMain;
    if (lastInlineDoc && lastInlineDoc !== document) {
      try {
        return lastInlineDoc.getElementById(BUTTON_CONTAINER_ID);
      } catch {
        lastInlineDoc = null;
      }
    }
    return null;
  }

  function removeAllButtons() {
    findInlineContainer()?.remove();
    document.getElementById(FLOATING_BTN_ID)?.remove();
    lastInlineDoc = null;
    renderedJobUrl = null;
    currentJobUrl = null;
  }

  function showToast(message: string, type: 'success' | 'error' | 'info' = 'success') {
    let container = document.getElementById(TOAST_CONTAINER_ID);
    if (!container) {
      container = document.createElement('div');
      container.id = TOAST_CONTAINER_ID;
      container.style.cssText = `
        position: fixed;
        bottom: 84px;
        right: 24px;
        z-index: 999999;
        display: flex;
        flex-direction: column;
        gap: 10px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      `;
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    const bgColor =
      type === 'success'
        ? 'linear-gradient(135deg, #059669, #10b981)'
        : type === 'error'
          ? 'linear-gradient(135deg, #e11d48, #f43f5e)'
          : 'linear-gradient(135deg, #4f46e5, #6366f1)';

    toast.style.cssText = `
      background: ${bgColor};
      color: white;
      padding: 14px 20px;
      border-radius: 12px;
      box-shadow: 0 10px 25px -5px rgba(0,0,0,0.4);
      font-size: 14px;
      font-weight: 600;
      max-width: 420px;
      line-height: 1.4;
      display: flex;
      align-items: center;
      gap: 10px;
      opacity: 0;
      transform: translateY(16px);
      transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    `;

    const span = document.createElement('span');
    span.textContent = message;
    toast.appendChild(span);
    container.appendChild(toast);

    requestAnimationFrame(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateY(0)';
    });

    const duration = type === 'error' ? 6000 : 4000;
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(16px)';
      setTimeout(() => {
        toast.remove();
      }, 250);
    }, duration);
  }

  function setButtonsState(state: ButtonState, canonicalUrl: string) {
    lastKnownState = state;
    const inlineCont = findInlineContainer();
    const floatCont = document.getElementById(FLOATING_BTN_ID);
    if (inlineCont) renderButton(inlineCont, state, canonicalUrl, false);
    if (floatCont) renderButton(floatCont, state, canonicalUrl, true);
  }

  function mountInlineContainer(): HTMLElement | null {
    const existing = findInlineContainer();
    if (existing) return existing;

    const target = adapter.findActionsMountTarget();
    if (!target) return null;

    const targetDoc = target.container.ownerDocument || document;
    lastInlineDoc = targetDoc;

    if (target.applyFlexLayout) {
      target.container.style.display = 'flex';
      target.container.style.flexWrap = 'wrap';
      target.container.style.alignItems = 'center';
      target.container.style.gap = '8px';
    }

    const inlineContainer = targetDoc.createElement('div');
    inlineContainer.id = BUTTON_CONTAINER_ID;
    inlineContainer.style.cssText = `
      position: relative;
      z-index: 10;
      display: inline-flex;
      align-items: center;
      margin-right: 8px;
      flex-shrink: 0;
    `;

    if (target.insertBefore && target.insertBefore.parentElement === target.container) {
      target.container.insertBefore(inlineContainer, target.insertBefore);
    } else {
      target.container.insertBefore(inlineContainer, target.container.firstChild);
    }

    return inlineContainer;
  }

  function mountFloatingContainer(): HTMLElement {
    let floatingContainer = document.getElementById(FLOATING_BTN_ID);
    if (!floatingContainer) {
      floatingContainer = document.createElement('div');
      floatingContainer.id = FLOATING_BTN_ID;
      floatingContainer.style.cssText = `
        position: fixed;
        bottom: 32px;
        right: 32px;
        z-index: 999998;
        display: flex;
        align-items: center;
      `;
      document.body.appendChild(floatingContainer);
    }
    return floatingContainer;
  }

  function renderButton(
    container: HTMLElement,
    state: ButtonState,
    canonicalUrl: string,
    isFloating: boolean
  ) {
    container.innerHTML = '';

    const doc = container.ownerDocument || document;
    const btn = doc.createElement('button');
    btn.type = 'button';
    btn.style.cssText = `
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 8px 16px;
      border-radius: 20px;
      font-weight: 600;
      font-size: 14px;
      font-family: system-ui, -apple-system, sans-serif;
      border: none;
      cursor: pointer;
      transition: all 0.2s ease;
      box-shadow: ${isFloating ? '0 8px 24px rgba(79, 70, 229, 0.45)' : '0 2px 8px rgba(0, 0, 0, 0.15)'};
    `;

    const label = doc.createElement('span');

    if (state === 'loading') {
      btn.style.background = '#e2e8f0';
      btn.style.color = '#64748b';
      btn.disabled = true;
      label.textContent = '⏳ Verificando...';
    } else if (state === 'already_added') {
      btn.style.background = '#10b981';
      btn.style.color = '#ffffff';
      btn.disabled = true;
      label.textContent = '✓ Vaga capturada';
    } else if (state === 'capturing') {
      btn.style.background = '#4338ca';
      btn.style.color = '#e0e7ff';
      btn.disabled = true;
      label.textContent = '⏳ Adicionando ao Kanban...';
    } else {
      btn.style.background = 'linear-gradient(135deg, #4f46e5, #6366f1)';
      btn.style.color = '#ffffff';
      label.textContent = `➕ ${isFloating ? 'TrackApply: Capturar vaga' : 'Adicionar ao Kanban'}`;
      btn.onmouseover = () => {
        btn.style.transform = 'translateY(-2px)';
        btn.style.boxShadow = '0 10px 25px rgba(79, 70, 229, 0.5)';
      };
      btn.onmouseout = () => {
        btn.style.transform = 'translateY(0)';
        btn.style.boxShadow = isFloating
          ? '0 8px 24px rgba(79, 70, 229, 0.45)'
          : '0 2px 8px rgba(0, 0, 0, 0.15)';
      };

      btn.onclick = async () => {
        if (!chrome.runtime?.id) {
          showToast(
            `⚠️ A extensão foi atualizada/recarregada. Por favor, atualize esta página do ${adapter.displayName} (F5) para reconectar.`,
            'error'
          );
          return;
        }

        const payload = adapter.extractJobData(canonicalUrl);
        if (!payload) {
          showToast('Não foi possível ler os detalhes da vaga.', 'error');
          return;
        }

        setButtonsState('capturing', canonicalUrl);

        try {
          const result = await chrome.runtime.sendMessage({
            action: 'CAPTURE_JOB',
            payload,
          });

          if (result?.success) {
            setButtonsState('already_added', canonicalUrl);
            showToast(
              `🎉 "${payload.title}" adicionada à coluna inicial do seu Kanban!`,
              'success'
            );
          } else {
            setButtonsState('add', canonicalUrl);
            showToast(result?.error || 'Erro ao capturar vaga.', 'error');
          }
        } catch (err: unknown) {
          setButtonsState('add', canonicalUrl);
          const errMsg = String((err as { message?: unknown })?.message || err || '');
          if (
            !chrome.runtime?.id ||
            errMsg.includes('Extension context invalidated') ||
            errMsg.includes('context invalidated')
          ) {
            showToast(
              `⚠️ A extensão foi atualizada/recarregada. Por favor, atualize esta página do ${adapter.displayName} (F5) para reconectar.`,
              'error'
            );
          } else {
            showToast('Erro de comunicação com a extensão TrackApply.', 'error');
          }
        }
      };
    }

    btn.appendChild(label);
    container.appendChild(btn);
  }

  async function injectOrUpdateCaptureButton() {
    // Nunca injeta elementos nem manipula o DOM em páginas de desafio (ex.: Cloudflare)
    if (adapter.isChallengeOrBlockedPage()) {
      if (findInlineContainer() || document.getElementById(FLOATING_BTN_ID)) {
        removeAllButtons();
      }
      return;
    }

    const canonicalUrl = adapter.getCanonicalJobUrl();
    if (!canonicalUrl) {
      removeAllButtons();
      return;
    }

    const existingInline = findInlineContainer();
    const existingFloating = document.getElementById(FLOATING_BTN_ID);

    // Evita re-renderizar continuamente na mesma vaga (elimina flicker)
    if (canonicalUrl === renderedJobUrl && existingFloating) {
      // Se o SPA recriou o painel de ações mantendo a mesma URL, re-injeta apenas o botão inline
      if (!existingInline) {
        const inlineCont = mountInlineContainer();
        if (inlineCont) {
          renderButton(inlineCont, lastKnownState, canonicalUrl, false);
        }
      }
      return;
    }

    // Remove botões antigos se a vaga mudou
    if (existingInline && currentJobUrl !== canonicalUrl) {
      existingInline.remove();
    }
    if (existingFloating && currentJobUrl !== canonicalUrl) {
      existingFloating.remove();
    }

    currentJobUrl = canonicalUrl;

    mountInlineContainer();
    mountFloatingContainer();

    if (isCheckingStatus) return;
    isCheckingStatus = true;
    renderedJobUrl = canonicalUrl;

    setButtonsState('loading', canonicalUrl);

    if (!chrome.runtime?.id) {
      setButtonsState('add', canonicalUrl);
      isCheckingStatus = false;
      return;
    }

    try {
      const statusRes = await chrome.runtime.sendMessage({
        action: 'CHECK_JOB_CAPTURED',
        job_url: canonicalUrl,
      });

      // Evita sobrescrever estado caso o usuário tenha trocado de vaga durante o fetch
      if (currentJobUrl !== canonicalUrl) return;

      if (statusRes && statusRes.isCaptured) {
        setButtonsState('already_added', canonicalUrl);
      } else {
        setButtonsState('add', canonicalUrl);
      }
    } catch {
      if (currentJobUrl === canonicalUrl) {
        setButtonsState('add', canonicalUrl);
      }
    } finally {
      isCheckingStatus = false;
    }
  }

  function scheduleUpdate() {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      injectOrUpdateCaptureButton();
    }, 300);
  }

  function handleUrlChange() {
    if (window.location.href !== lastHref) {
      lastHref = window.location.href;
      scheduleUpdate();
    }
  }

  return {
    start() {
      observer = new MutationObserver((mutations) => {
        const isOnlyOwnMutations = mutations.every((m) => {
          const target = m.target as HTMLElement;
          return target.closest?.(
            `#${BUTTON_CONTAINER_ID}, #${FLOATING_BTN_ID}, #${TOAST_CONTAINER_ID}`
          );
        });
        if (isOnlyOwnMutations) return;
        scheduleUpdate();
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true,
      });

      window.addEventListener('popstate', handleUrlChange);
      window.addEventListener('hashchange', handleUrlChange);

      // Captura mudanças SPA via history.pushState/replaceState (?vjk=, ?currentJobId=)
      hrefPollTimer = setInterval(handleUrlChange, 600);

      setTimeout(() => {
        injectOrUpdateCaptureButton();
      }, 1000);
    },

    stop() {
      observer?.disconnect();
      observer = null;
      if (debounceTimer) {
        clearTimeout(debounceTimer);
        debounceTimer = null;
      }
      if (hrefPollTimer) {
        clearInterval(hrefPollTimer);
        hrefPollTimer = null;
      }
      window.removeEventListener('popstate', handleUrlChange);
      window.removeEventListener('hashchange', handleUrlChange);
      removeAllButtons();
    },
  };
}
