# Roadmap — Job Application Tracker

## Fase 0 — Fundação
- Setup do projeto Supabase (Auth, Postgres, RLS policies base).
- Setup do app web (Vite + React + TypeScript + Tailwind).
- Migration inicial: `profiles`, `stages`, `jobs`, `applications`, `stage_history`.
- Rotina de criação das 8 colunas padrão no cadastro de cada novo usuário.

## Fase 1 — MVP funcional (uso pessoal do criador)
- Extensão de navegador: content script + botão de captura + popup de login.
- Fluxo de autenticação extensão ↔ app web.
- Kanban funcional: renderização de colunas dinâmicas, drag-and-drop, criação de `stage_history` automática.
- Detalhe do card com notas e histórico.
- Uso real no dia a dia de candidaturas do criador, validando o fluxo ponta a ponta.

## Fase 2 — Refinamento de produto
- Filtros e busca no Kanban.
- Edição de colunas pelo usuário (customização do funil).
- Métricas básicas de funil (tempo médio por etapa, taxa de conversão).
- Ajustes de UX baseados no uso real da Fase 1.
- **Contatos do processo:** CRUD de contatos por candidatura (tabela `contacts`).
- **Skills exigidas pela vaga:** catálogo compartilhado de skills (`skills`), tagueamento manual por vaga (`job_skills`).
- **Perfil de skills do usuário:** tela de cadastro de skills próprias (`user_skills`).
- **Nível de match candidato-vaga:** cálculo simples (interseção de skills ÷ total de skills da vaga), exibido como badge no card e no detalhe.

Estas quatro funcionalidades entram juntas nesta fase, pois compartilham a mesma base — o catálogo de skills.

## Fase 3 — Abertura para SaaS multiusuário
- Publicação da extensão na Chrome Web Store.
- Onboarding self-service para novos usuários (cadastro → instalação da extensão → primeira captura guiada).
- Definição e implementação de billing via Stripe: trial de 15 dias sem cartão + 4 planos pagos (Mensal, Trimestral, Semestral, Anual) — ver `06-billing.md` para a especificação completa (schema `subscriptions`/`billing_events`, webhooks, fluxo de checkout, lógica de bloqueio de acesso).
- Métricas avançadas e possíveis exportações (ex.: CSV do funil).

## Fase 4 — Expansão (exploratória, não comprometida)
- Suporte a outras fontes de vaga além do LinkedIn (Gupy, Indeed) via o mesmo modelo de extensão assistida.
- Extensão para Firefox.
- Notificações/alertas (ex.: candidatura parada há X dias em uma etapa).
