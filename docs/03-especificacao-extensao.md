# Especificação da Extensão de Navegador

## 1. Objetivo

Permitir que o usuário capture, com um clique, a vaga do LinkedIn ou Indeed Brasil que está vendo na tela, enviando os dados diretamente para o seu Kanban — sem automatizar login, sem simular navegação, sem violar os Termos de Uso das plataformas.

## 2. Plataforma e permissões

- **Manifest V3** (Chrome/Edge).
- **Permissões mínimas necessárias:**
  - `storage` — para guardar o JWT de sessão localmente.
  - `host_permissions` restrito a `https://www.linkedin.com/*` e `https://br.indeed.com/*` — a extensão não deve ter acesso amplo a outros domínios.

**Nota importante:** `activeTab` **não** deve ser declarada. Como o content script é injetado de forma estática via `content_scripts`/`matches` (não via `chrome.scripting.executeScript` sob clique no ícone), `activeTab` nunca é de fato exercida — e a Chrome Web Store rejeita extensões que declaram permissão não utilizada. Essa rejeição já ocorreu uma vez neste projeto; não reintroduzir `activeTab` no manifest sem uma necessidade real e documentada.

## 3. Componentes

### 3.1 Content script (arquitetura de adapters)
- Entrypoint único (`src/content-script.ts`) injetado apenas em `linkedin.com/jobs/*` e `br.indeed.com/*`.
- Seleciona o adapter pelo hostname (`src/providers/linkedin.ts` ou `src/providers/indeed.ts`), compartilhando UI, toasts, estados, extração de skills e observação SPA em `src/core/`.
- No `br.indeed.com`, o adapter normaliza qualquer rota (`/viewjob?jk=...`, `/jobs?...&vjk=...`, páginas em PT-BR) para a URL canônica `https://br.indeed.com/viewjob?jk=<JK>`, prioriza JSON-LD `JobPosting` / `data-testid` / `#jobDescriptionText`, e **não injeta elementos** durante páginas de desafio Cloudflare/Turnstile.
- Observa o DOM (via `MutationObserver` + detecção de troca de URL SPA) e injeta um botão "➕ Adicionar ao Kanban" (inline e flutuante) na vaga visível.
- Ao clicar, extrai do DOM os dados visíveis da vaga (incluindo `salary_info` no Indeed quando disponível).
- Envia esses dados via `chrome.runtime.sendMessage` para o background/service worker, que faz a chamada autenticada ao Supabase.

### 3.2 Service worker (background)
- Mantém o JWT de sessão em memória/`chrome.storage.local`.
- Recebe os dados extraídos do content script e faz a requisição HTTP (Edge Function do Supabase) para persistir a vaga + criar a `application` na coluna inicial ("Vagas").
- Trata erros de rede/token expirado, disparando refresh de sessão quando necessário.

### 3.3 Popup
- Tela mínima: se não autenticado, botão de login (abre fluxo OAuth/email do Supabase Auth em nova aba, retorna o token via `postMessage` ou deep link).
- Se autenticado: mostra nome do usuário conectado, contador de vagas capturadas na sessão, link para abrir o app web.

## 4. Fluxo de autenticação (extensão ↔ backend)

1. Usuário clica em "Login" no popup da extensão.
2. Abre-se a página de login do app web (ou um fluxo dedicado `/extension-auth`).
3. Após login bem-sucedido no Supabase Auth, o app web gera um token e o comunica de volta à extensão (via `chrome.runtime` messaging entre a página web e a extensão, usando um content script auxiliar apenas nessa página de callback).
4. A extensão armazena o token em `chrome.storage.local` (nunca em `localStorage` da página do LinkedIn).
5. Requisições subsequentes da extensão ao Supabase incluem esse token no header `Authorization`.

## 5. Tratamento de duplicidade

Antes de criar uma nova `application`, a extensão verifica (via consulta autenticada ao Supabase por `job_url`) se já existe uma `job` com a mesma URL canônica (`job_url`) para aquele usuário. Se existir, o botão exibe "Vaga capturada" em vez de duplicar o card no Kanban.

## 6. Fora de escopo do MVP da extensão

- Captura automática em lote (percorrer todas as vagas da página sem interação do usuário) — mantém o modelo 100% assistido por clique, para não se aproximar de comportamento de scraping automatizado.
- Edição da vaga diretamente no popup — edição acontece no app web.

## 7. Distribuição

- **MVP/testes:** carregar via "Carregar sem compactação" no `chrome://extensions`, distribuindo o build como `.zip` para os primeiros testadores.
- **Fase SaaS:** submissão à Chrome Web Store, com atenção à política de dados de sites de terceiros (declarar claramente que a extensão lê apenas dados visíveis na tela do próprio usuário, sem armazenar credenciais do LinkedIn).
