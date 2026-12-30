# Job Application Tracker — Documentação do Projeto

Kanban para gestão de candidaturas a vagas do LinkedIn, com captura assistida via extensão de navegador.

## Índice

1. [`00-visao-produto.md`](./00-visao-produto.md) — problema, público, proposta de valor e decisão de arquitetura sobre a integração com o LinkedIn.
2. [`01-arquitetura-tecnica.md`](./01-arquitetura-tecnica.md) — stack completo (frontend, extensão, backend) e diagrama de componentes.
3. [`02-modelo-dados.md`](./02-modelo-dados.md) — schema conceitual, RLS, índices e diagrama de relacionamento.
4. [`03-especificacao-extensao.md`](./03-especificacao-extensao.md) — especificação detalhada da extensão de navegador.
5. [`04-especificacao-telas.md`](./04-especificacao-telas.md) — telas do app web.
6. [`05-roadmap.md`](./05-roadmap.md) — roadmap faseado, do MVP pessoal ao SaaS multiusuário.
7. [`06-billing.md`](./06-billing.md) — especificação de billing (Stripe) para a Fase 3 do roadmap.
8. [`08-landing-page.md`](./08-landing-page.md) — plano da landing page de marketing (rota `/`).

## Prompts de handoff (`/prompts`)

Prompts em primeira pessoa, prontos para colar em uma nova conversa com agente de desenvolvimento:

- [`prompts/prompt-backend-supabase.md`](./prompts/prompt-backend-supabase.md)
- [`prompts/prompt-frontend-kanban.md`](./prompts/prompt-frontend-kanban.md)
- [`prompts/prompt-extensao.md`](./prompts/prompt-extensao.md)
- [`prompts/prompt-correcao-chrome-webstore.md`](./prompts/prompt-correcao-chrome-webstore.md) — correção pontual da rejeição da Chrome Web Store por permissão `activeTab` não utilizada.
- [`prompts/prompt-doc-extensao-activetab.md`](./prompts/prompt-doc-extensao-activetab.md) — garante que a documentação e as rules registrem a decisão sobre `activeTab`, prevenindo regressão futura.
- [`prompts/prompt-landing-page.md`](./prompts/prompt-landing-page.md) — implementação da landing page de marketing na rota `/`.
- [`prompts/prompt-billing-stripe.md`](./prompts/prompt-billing-stripe.md) — implementação do trial de 15 dias e billing via Stripe.

## Decisão-chave do projeto

Não há integração via API oficial do LinkedIn nem scraping automatizado — ambos avaliados e descartados por restrição de acesso e risco de banimento de conta, respectivamente. A captura de vagas é feita de forma assistida: o usuário navega normalmente no LinkedIn e usa um botão injetado pela extensão para adicionar, com um clique, a vaga que está vendo ao Kanban.
