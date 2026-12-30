# Prompt de Handoff — Extensão de Navegador (Captura de Vagas)

Sou o responsável por implementar a extensão de navegador do projeto **Job Application Tracker**, que permite capturar, com um clique, a vaga do LinkedIn que o usuário está vendo na tela, enviando-a para o Kanban do app.

## Contexto e restrição fundamental
Esta extensão **não automatiza login nem simula navegação** no LinkedIn. Ela apenas lê o DOM da página que o próprio usuário já está navegando manualmente, de forma assistida por clique. Isso é uma decisão deliberada para não violar os Termos de Uso do LinkedIn e não colocar em risco a conta do usuário. Nenhuma captura em lote/automática faz parte deste escopo.

## Stack a usar
- Manifest V3 (Chrome/Edge), TypeScript.
- Build via `@crxjs/vite-plugin` sobre Vite — gera automaticamente os artefatos exigidos pelo manifest (content script, service worker, popup) a partir de um único `vite.config.ts`, evitando configuração manual de bundling separada para cada entry point.

## Passo 0 — Setup do projeto (executar antes de qualquer implementação)

```bash
npm create vite@latest trackapply-extension -- --template vanilla-ts
cd trackapply-extension

npm install -D @crxjs/vite-plugin
npm install @supabase/supabase-js
npm install -D @types/chrome
```

Estrutura de arquivos a criar:
```
trackapply-extension/
├── manifest.json          # manifest V3, referenciado pelo @crxjs/vite-plugin
├── src/
│   ├── content-script.ts  # injetado em linkedin.com/jobs/*
│   ├── background.ts      # service worker
│   └── popup/
│       ├── popup.html
│       └── popup.tsx      # (ou .ts, se optar por não usar React no popup)
└── vite.config.ts         # importa o manifest.json via crx()
```

Configurar `vite.config.ts` com o plugin `crx` do `@crxjs/vite-plugin`, apontando para `manifest.json` — esse plugin resolve automaticamente os múltiplos entry points do Manifest V3 (content script, background, popup) em um único build, e recarrega a extensão automaticamente durante `npm run dev` (hot reload no `chrome://extensions`).

Criar `.env` (não commitado) com a URL e a anon key do Supabase, no mesmo padrão do app web, para o service worker inicializar o client do Supabase.

Confirmar que `npm run build` gera a pasta `dist/` carregável via "Carregar sem compactação" antes de iniciar a implementação abaixo.

## O que preciso implementar

1. **`manifest.json`:**
   - `host_permissions` restrito a `https://www.linkedin.com/*` e `http://localhost:5173/*` (necessário apenas em desenvolvimento, para o content script auxiliar de `/extension-auth` funcionar — trocar/adicionar a URL de produção quando o app for publicado).
   - Permissões: `activeTab`, `storage`.
   - Declaração do content script para `linkedin.com/jobs/*`, do service worker (background) e do popup.

2. **Content script:**
   - Usar `MutationObserver` para lidar com o DOM dinâmico do LinkedIn (SPA).
   - Injetar um botão "➕ Adicionar ao Kanban" no card/detalhe de vaga visível.
   - Ao clicar, extrair: título, empresa, localização, URL canônica da vaga, texto da descrição.
   - Enviar os dados via `chrome.runtime.sendMessage` para o service worker.
   - Antes de mostrar o botão como "adicionar", verificar (via mensagem ao service worker, que consulta o backend) se aquela `linkedin_url` já foi capturada por este usuário; se sim, exibir "Já adicionada".

3. **Service worker (background):**
   - Gerenciar o token de sessão (armazenado via `chrome.storage.local`, nunca em `localStorage` de página).
   - Receber a mensagem do content script e chamar a Edge Function `capture-job` do Supabase, com o token no header `Authorization`.
   - Tratar erro de token expirado, disparando refresh de sessão.

4. **Popup:**
   - Se não autenticado: botão que abre a página `/extension-auth` do app web em nova aba.
   - Se autenticado: exibir nome/e-mail do usuário conectado e um link para abrir o app web.

5. **Fluxo de recebimento do token pós-login:**
   - Um content script auxiliar, restrito à página `/extension-auth` do app web, escuta o token gerado após login e o repassa à extensão via `chrome.runtime` messaging.
   - Em desenvolvimento, o app web roda em `http://localhost:5173` — declare esse domínio no `host_permissions`/`matches` do content script auxiliar via uma variável de ambiente ou constante única no código (ex.: `APP_WEB_URL`), nunca hardcoded em mais de um lugar. Quando o app for publicado (Vercel), essa constante muda para a URL de produção, sem precisar alterar a lógica do fluxo.

## Entregável esperado
Extensão completa e funcional para carregamento via "Carregar sem compactação" no `chrome://extensions`, pronta para os primeiros testes reais de captura de vaga.
