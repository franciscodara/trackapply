# Prompt de Handoff — Billing (Stripe) e Trial de 15 Dias

Sou o responsável por implementar a camada de billing do TrackApply: trial gratuito
de 15 dias sem cartão, seguido de bloqueio de acesso até assinatura de um dos 4
planos pagos via Stripe. A especificação completa está em `docs/06-billing.md` —
leia esse arquivo primeiro, ele define o modelo de dados, o fluxo e os valores
exatos dos planos.

## Pré-requisito manual (fazer antes de rodar este prompt)
Os 4 Prices recorrentes já existem no Dashboard do Stripe (conta sandbox
`Trackapply`), mapeados assim:

| `plan_type` | `price_id` | Valor |
|---|---|---|
| `mensal` | `price_1U2AFbRxWpbCx09GAHH4R3yi` | R$ 34,90/mês |
| `trimestral` | `price_1U2AFbRxWpbCx09Gnsfis1l0` | R$ 89,70 a cada 3 meses |
| `semestral` | `price_1U2AFbRxWpbCx09GdIgLzkuO` | R$ 149,40 a cada 6 meses |
| `anual` | `price_1U2AFbRxWpbCx09GEYRq3y4U` | R$ 238,80/ano |

Use exatamente esses IDs na constante de mapeamento da Edge Function
`create-checkout-session` — não gere nem invente outros IDs.

## O que preciso que você faça

### 1. Migration — ajuste em `profiles` e novas tabelas
- Adicionar em `profiles`: `plan` (default `'trial'`), `trial_started_at`,
  `trial_ends_at`.
- Criar `subscriptions` e `billing_events` conforme `06-billing.md` seção 4.
- Ajustar o trigger `handle_new_user()` (já existente) para também preencher
  `trial_started_at = now()` e `trial_ends_at = now() + interval '15 days'` na
  criação do usuário.
- RLS: `subscriptions` restrita a `auth.uid() = user_id` (leitura); escrita
  apenas via service role. `billing_events` sem acesso via client.

### 2. Função SQL `check_access(user_id)`
Implementar exatamente a lógica da seção 8 de `06-billing.md`, retornando
`'active'`, `'trial_active'` ou `'blocked'`.

### 3. Edge Function `create-checkout-session`
- Recebe `plan_type` (`mensal`/`trimestral`/`semestral`/`anual`) do usuário
  autenticado.
- Mapeia `plan_type` para o `price_id` correspondente do Stripe, usando exatamente
  a tabela do "Pré-requisito manual" acima — os 4 IDs já são reais e confirmados,
  não são placeholder.
- Cria (ou reaproveita, buscando por e-mail) o Customer no Stripe.
- Cria a Checkout Session e retorna a URL para o client redirecionar.

### 4. Edge Function `stripe-webhook`
Implementar o tratamento dos 4 eventos da seção 7 de `06-billing.md`
(`checkout.session.completed`, `customer.subscription.updated`,
`customer.subscription.deleted`, `invoice.payment_failed`), com:
- Validação da assinatura via `stripe-signature` header.
- Idempotência via `stripe_event_id` único em `billing_events`.

### 5. Frontend — hook de status de acesso
- Um hook `useAccessStatus()` que consulta `check_access(user_id)` (via RPC do
  Supabase) e retorna o status atual.
- Uma rota/guard que, quando o status é `'blocked'`, redireciona para uma tela de
  "Seu trial acabou" reaproveitando o componente de pricing da landing page (se já
  existir; caso contrário, um componente simples com os 4 planos e botão que chama
  `create-checkout-session`).
- A extensão (Edge Function `capture-job`) NÃO deve ser bloqueada por esta lógica
  nesta tarefa — isso é uma decisão em aberto, não implemente bloqueio lá sem eu
  confirmar antes.

## Variáveis de ambiente
Já configuradas nas plataformas (confirmado em 08/08/2026) — você pode assumir que
existem e usá-las diretamente no código, sem tratamento de "variável ausente":
- Vercel: `VITE_STRIPE_PUBLISHABLE_KEY` (nos 3 ambientes — Production, Preview,
  Development).
- Supabase secrets: `STRIPE_SECRET_KEY` e `STRIPE_WEBHOOK_SECRET`.

Não crie, sugira ou peça essas variáveis novamente — elas já existem. Se algum
teste seu indicar que uma delas não está acessível no ambiente de execução,
reporte isso como um problema a investigar, não como algo a configurar do zero.

## Restrições
- Não implemente trial nativo do Stripe (`trial_period_days`) — o trial é
  controlado 100% pela aplicação, sem envolver o Stripe até o momento do
  pagamento real.
- Não crie lógica de upgrade/downgrade entre planos — fora de escopo desta fase.
- Não toque na Edge Function `capture-job` nesta tarefa.
