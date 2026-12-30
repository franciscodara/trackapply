# Prompt de Handoff — Frontend Kanban (App Web)

Sou o responsável por implementar o app web do projeto **Job Application Tracker**: um Kanban para gestão de candidaturas a vagas capturadas do LinkedIn via extensão de navegador.

## Contexto
O backend (Supabase) já expõe as tabelas `profiles`, `stages`, `jobs`, `applications` e `stage_history`, com RLS ativo por `user_id`. As colunas do Kanban são dinâmicas (vêm de `stages`, não são fixas no código).

## Stack a usar
- React + TypeScript, via Vite.
- Tailwind CSS para estilização.
- `dnd-kit` para drag-and-drop entre colunas.
- TanStack Query para data fetching/cache com o client do Supabase.
- Zustand para estado local de UI (filtros ativos, modais).

## Passo 0 — Setup do projeto (executar antes de qualquer tela)

```bash
# criar o projeto Vite com template React + TypeScript
npm create vite@latest trackapply-web -- --template react-ts
cd trackapply-web

# Tailwind CSS
npm install tailwindcss @tailwindcss/vite

# demais dependências da stack
npm install @supabase/supabase-js @tanstack/react-query zustand @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities

# instalar dependências base do projeto
npm install
```

Configurar `vite.config.ts` incluindo o plugin do Tailwind (`@tailwindcss/vite`) e importar `tailwindcss` no CSS principal (`@import "tailwindcss";`), conforme a documentação do Tailwind v4 — não usar o fluxo de `tailwind.config.js` da v3, que está descontinuado.

Criar um arquivo `.env.local` (nunca commitado — adicionar ao `.gitignore`) com:
```
VITE_SUPABASE_URL=<url do projeto Supabase>
VITE_SUPABASE_ANON_KEY=<anon key do projeto Supabase>
```

Confirmar que o projeto builda (`npm run dev`) antes de iniciar a implementação das telas abaixo.

## O que preciso implementar

1. **Tela de autenticação** (login/cadastro via Supabase Auth) e rota `/extension-auth` que comunica o token de sessão de volta à extensão instalada (via `chrome.runtime` messaging).

2. **Tela principal do Kanban:**
   - Buscar `stages` do usuário autenticado, ordenadas por `order`, e renderizar como colunas.
   - Buscar `applications` (join com `jobs`) do usuário, agrupadas por `stage_id`, renderizadas como cards em cada coluna.
   - Drag-and-drop de cards entre colunas, com optimistic update: ao soltar o card, atualizar a UI imediatamente e disparar a mutação no Supabase (update de `stage_id` na `application` + insert em `stage_history` com `from_stage_id`/`to_stage_id`).
   - Ao mover um card para a coluna marcada como correspondente a "Aplicada", preencher `applied_at` automaticamente (editável depois pelo usuário).
   - Estado vazio por coluna com mensagem orientativa.

3. **Painel/modal de detalhe do card:** descrição completa da vaga, campo de notas livres, timeline de `stage_history`, link para a vaga original, ação de exclusão. Incluir também:
   - **Skills exigidas:** tags editáveis (`job_skills`), com autocomplete sobre o catálogo `skills` e opção de criar skill nova.
   - **Nível de match:** badge percentual, calculado via a função `match_score(user_id, job_id)` do backend — exibir "Sem skills marcadas" quando a vaga não tiver `job_skills` cadastradas.
   - **Contatos:** lista de `contacts` da candidatura (nome, cargo, e-mail, telefone), com CRUD direto no card.

4. **Tela de perfil do usuário:** cadastro de `user_skills` (mesmo componente de tags/autocomplete usado nas skills da vaga), que alimenta o cálculo de match em todas as candidaturas do usuário.

5. **Filtros:** por empresa, localização, palavra-chave (título/descrição) e intervalo de datas — aplicados sobre a query de `applications`.

6. **Tela de configurações de colunas:** listar, renomear, reordenar (`order`) e remover/adicionar `stages` do usuário.

## Restrições importantes
- Toda query de dados deve confiar na RLS do Supabase para isolamento entre usuários — não replicar essa lógica de filtro manualmente no client como única barreira.
- Colunas nunca devem ser hardcoded no componente do Kanban; sempre vir de `stages`.

## Entregável esperado
Estrutura do app React/TypeScript com as telas acima, componentizado, com hooks de dados via TanStack Query isolados dos componentes de apresentação.
