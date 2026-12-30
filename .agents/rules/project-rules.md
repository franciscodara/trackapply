# Regras do Projeto — TrackApply

## Idioma e estilo de resposta
- Responda sempre em português do Brasil.
- Seja direto e técnico. Evite preâmbulos longos antes de código ou decisões.
- Quando propuser uma decisão de arquitetura, explique o motivo em 1-2 frases — não é preciso justificar decisões triviais.

## Stack do projeto (não sugerir alternativas sem justificativa forte)
- Frontend: React + TypeScript, via Vite.
- Estilização: Tailwind CSS.
- Drag-and-drop: `dnd-kit`.
- Data fetching/cache: TanStack Query.
- Estado local de UI: Zustand.
- Backend: Supabase (Auth, Postgres, Edge Functions em Deno, Storage).
- Extensão de navegador: Manifest V3, TypeScript.
- Deploy do frontend: Vercel.

## Regras inegociáveis de segurança
- Toda tabela que armazena dado de usuário (`applications`, `stages`, `stage_history`, `user_skills`, `contacts`) DEVE ter Row Level Security (RLS) ativado antes de qualquer merge/deploy. Nunca proponha desabilitar RLS "temporariamente para testar".
- `contacts` contém dado sensível de terceiros (nomes, e-mails, telefones de recrutadores/gestores) — nunca libere leitura pública nessa tabela, mesmo que pareça conveniente para alguma feature futura.
- O manifest da extensão nunca deve declarar a permissão `activeTab`. O content script é injetado estaticamente via `content_scripts`/`matches`, não via `chrome.scripting.executeScript` sob clique — `activeTab` não é exercida nesse modelo, e a Chrome Web Store já rejeitou o pacote por esse motivo uma vez.
- Nunca implemente ou sugira automação de login no LinkedIn, scraping via Selenium/Playwright simulando sessão, ou qualquer captura de vaga que não seja iniciada por clique manual do usuário na extensão. Esta é uma decisão de produto já tomada, documentada em `docs/00-visao-produto.md`, e não deve ser revisitada sem eu pedir explicitamente.
- O JWT de sessão da extensão deve ser armazenado apenas em `chrome.storage.local`, nunca em `localStorage` de página (risco de acesso por scripts de terceiros na página do LinkedIn).

## Modelagem
- As colunas do Kanban (`stages`) são dados, não enum fixo no código. Nunca hardcode nomes de coluna em componentes ou queries — sempre buscar de `stages`.

## Documentação de referência
- O contexto completo do produto está em `docs/`. Antes de propor uma feature nova, verifique se já há uma decisão documentada em `docs/00-visao-produto.md` (visão), `docs/01-arquitetura-tecnica.md` (arquitetura) ou `docs/02-modelo-dados.md` (schema).
- Ao adicionar uma tabela, coluna ou policy nova, atualize `docs/02-modelo-dados.md` na mesma tarefa — não deixe a documentação divergir do schema real.

## Quando pedir confirmação antes de agir
- Antes de criar ou alterar uma migration que afete RLS.
- Antes de adicionar uma nova permissão (`host_permissions`, `permissions`) no `manifest.json` da extensão.
- Antes de remover ou renomear uma coluna existente do schema.
