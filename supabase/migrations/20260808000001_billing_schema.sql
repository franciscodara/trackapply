-- ==============================================================================
-- TrackApply — Billing Schema Migration
-- 06. Trial de 15 dias + Subscriptions Stripe + check_access
-- ==============================================================================

-- ==============================================================================
-- 1. AJUSTE EM profiles
--    - Drop do constraint antigo (confirmado: profiles_plan_check, 'free'|'pro')
--    - Novas colunas de trial
--    - Novo constraint com todos os valores válidos
--    - Novo default 'trial'
-- ==============================================================================

alter table public.profiles
  drop constraint profiles_plan_check;

-- Migrar dados existentes antes de recriar o constraint:
-- Usuários com 'free' ou 'pro' (modelo antigo) que não tenham subscription ativa
-- passam para 'expired' — o estado correto para "sem trial, sem assinatura".
-- Em ambiente de desenvolvimento/sandbox isso afeta apenas contas de teste.
update public.profiles
  set plan = 'expired'
  where plan in ('free', 'pro');

alter table public.profiles
  add column trial_started_at timestamptz,
  add column trial_ends_at    timestamptz;

alter table public.profiles
  add constraint profiles_plan_check
    check (plan in ('trial', 'mensal', 'trimestral', 'semestral', 'anual', 'expired'));

alter table public.profiles
  alter column plan set default 'trial';


-- ==============================================================================
-- 2. TABELA: subscriptions
-- ==============================================================================
create table public.subscriptions (
  id                     uuid        primary key default gen_random_uuid(),
  user_id                uuid        not null unique references public.profiles(id) on delete cascade,
  stripe_customer_id     text        not null,
  stripe_subscription_id text,
  plan_type              text        not null check (plan_type in ('mensal', 'trimestral', 'semestral', 'anual')),
  status                 text        not null check (status in ('active', 'past_due', 'canceled', 'incomplete')),
  current_period_end     timestamptz,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);

create index idx_subscriptions_user_id
  on public.subscriptions(user_id);

create index idx_subscriptions_stripe_customer_id
  on public.subscriptions(stripe_customer_id);

-- trigger updated_at
create trigger handle_subscriptions_updated_at
  before update on public.subscriptions
  for each row execute function public.handle_updated_at();

-- ==============================================================================
-- 3. TABELA: billing_events (auditoria — uso exclusivo de Edge Functions)
-- ==============================================================================
create table public.billing_events (
  id              uuid        primary key default gen_random_uuid(),
  user_id         uuid        references public.profiles(id) on delete set null,
  stripe_event_id text        not null unique,
  type            text        not null,
  payload         jsonb       not null default '{}',
  received_at     timestamptz not null default now()
);

create index idx_billing_events_stripe_event_id
  on public.billing_events(stripe_event_id);

create index idx_billing_events_user_id
  on public.billing_events(user_id);

-- ==============================================================================
-- 4. ROW LEVEL SECURITY
-- ==============================================================================

-- subscriptions: usuário só lê a própria linha; escrita exclusiva via service role (webhook)
alter table public.subscriptions enable row level security;

create policy "Usuários visualizam sua própria subscription"
  on public.subscriptions
  for select
  using (auth.uid() = user_id);

-- billing_events: sem acesso algum via client — apenas service role
alter table public.billing_events enable row level security;
-- (sem policies para 'authenticated' ou 'anon' — acesso exclusivo via service role)

-- ==============================================================================
-- 5. FUNÇÃO: check_access(p_user_id)
--    Retorna 'active' | 'trial_active' | 'blocked'
--    Lógica conforme docs/06-billing.md seção 8
-- ==============================================================================
create or replace function public.check_access(p_user_id uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select
    case
      when p.plan != 'trial' and s.status = 'active' then 'active'
      when p.plan = 'trial' and now() < p.trial_ends_at then 'trial_active'
      else 'blocked'
    end
  from profiles p
  left join subscriptions s on s.user_id = p.id
  where p.id = p_user_id;
$$;

-- Permitir que usuários autenticados chamem check_access via RPC
grant execute on function public.check_access(uuid) to authenticated;

-- ==============================================================================
-- 6. ATUALIZAÇÃO DO TRIGGER handle_new_user()
--    Agora também preenche trial_started_at, trial_ends_at e usa plan = 'trial'
-- ==============================================================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  -- 1. Inserir perfil com trial de 15 dias
  insert into public.profiles (id, full_name, plan, trial_started_at, trial_ends_at)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    'trial',
    now(),
    now() + interval '15 days'
  );

  -- 2. Inserir as 8 colunas padrão na tabela stages
  insert into public.stages (user_id, name, "order", is_terminal)
  values
    (new.id, 'Vagas',                  1, false),
    (new.id, 'Selecionadas',           2, false),
    (new.id, 'Aplicadas',              3, false),
    (new.id, 'Entrevista com RH',      4, false),
    (new.id, 'Entrevista técnica',     5, false),
    (new.id, 'Entrevista com cliente', 6, false),
    (new.id, 'Aprovado',               7, true),
    (new.id, 'Recusada',               8, true);

  return new;
end;
$$ language plpgsql security definer set search_path = public;

-- ==============================================================================
-- VERIFICAÇÃO (comentário de auditoria — não executa em produção)
-- Para testar isolamento de RLS após aplicar:
--
--   -- Como usuário A: deve retornar 1 linha
--   select * from subscriptions;
--
--   -- Como usuário B tentando ler subscription de A: deve retornar 0 linhas
--   select * from subscriptions where user_id = '<uuid-de-A>';
--
--   -- Como service_role: retorna todas as linhas (sem restrição RLS)
-- ==============================================================================
