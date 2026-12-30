# Prompt de Handoff — Correção de Permissão Não Utilizada (Rejeição Chrome Web Store)

A extensão TrackApply foi rejeitada pela Chrome Web Store com o seguinte motivo:
"Solicita, mas não utiliza a permissão: activeTab"

## Contexto
Nossa arquitetura injeta o content script de forma estática via `content_scripts` +
`matches` no manifest (para `https://www.linkedin.com/jobs/*`), não via
`chrome.scripting.executeScript` disparado por clique no ícone da extensão. Por isso,
a permissão `activeTab` nunca deveria ser de fato exercida — ela só seria necessária
no modelo de injeção dinâmica, que não é o nosso.

**Importante: pode ser que essa correção já tenha sido feita em uma sessão anterior.
Antes de alterar qualquer coisa, verifique o estado atual do código. Só aplique
mudanças no que ainda não estiver corrigido — não reescreva nem toque no que já
estiver conforme o esperado.**

## O que preciso que você faça

### 1. Diagnóstico (sempre executar primeiro, antes de qualquer edição)

- Abra `manifest.json` e verifique se `"activeTab"` ainda está presente no array
  `permissions`.
- Audite todo o código (`background.ts`/service worker, `popup.tsx`,
  `content-script.ts`) procurando por qualquer chamada que dependa de `activeTab`,
  como:
  - `chrome.scripting.executeScript`
  - `chrome.tabs.captureVisibleTab`
  - Qualquer uso de `chrome.tabs.query` combinado com a expectativa de acesso
    temporário de host que só `activeTab` concede
- Verifique a versão atual em `manifest.json` (campo `version`).

Me reporte o que encontrou em cada um desses três pontos antes de prosseguir para
qualquer edição.

### 2. Só execute os passos abaixo para o que ainda estiver pendente

- Se `"activeTab"` ainda estiver no array `permissions`: remova.
  Se encontrar algum uso legítimo dela no código (item anterior), NÃO remova ainda —
  me avise primeiro, pois nesse caso precisamos decidir se vale manter `activeTab`
  com justificativa real, ou resolver via `content_scripts` estático como o resto
  da extensão já faz.
- Se o manifest final ainda não contiver exatamente:
  - `permissions`: `["storage"]`
  - `host_permissions`: `["https://www.linkedin.com/*"]` (e o domínio do app web,
    se já estiver declarado para o fluxo de `/extension-auth`)
  ajuste para esse estado.
- Se a versão em `manifest.json` ainda estiver em `1.0.0`: incremente para `1.0.1`,
  para manter rastreabilidade clara de que essa é a build corrigida pós-rejeição.
  Se já estiver em `1.0.1` ou superior, não altere — isso indica que a correção
  provavelmente já foi aplicada antes.

### 3. Build final

- Rode o build (`npm run build`) e gere o pacote `.zip` da pasta `dist/` pronto
  para upload manual na Chrome Web Store — não precisa automatizar o upload,
  só entregar o `.zip` no caminho de output do projeto.

## Restrição
Não adicione nenhuma permissão nova "para o futuro" — a mensagem de rejeição do
Chrome cita explicitamente essa prática como proibida ("não tente preparar seu
produto para usos futuros solicitando uma permissão que ainda não é usada").
