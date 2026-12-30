-- ==============================================================================
-- TrackApply — Modelo de doações + selos de doador
-- Substitui trial/assinaturas: a plataforma é 100% gratuita.
-- Doações são pagamentos únicos (Stripe Checkout mode=payment); cada doação
-- concede um selo com validade de 13 meses (renovação manual).
-- ==============================================================================

-- 1. Remover o modelo antigo (sem usuários reais: apenas contas admin/teste)
drop function if exists public.check_access(uuid);
drop table if exists public.subscriptions cascade;

alter table public.profiles drop constraint if exists profiles_plan_check;
alter table public.profiles
  drop column if exists plan,
  drop column if exists trial_started_at,
  drop column if exists trial_ends_at;

-- 2. handle_new_user sem plano/trial
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''));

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

-- 3. Tabela donations (registro de cada pagamento)
create table public.donations (
  id                       uuid        primary key default gen_random_uuid(),
  user_id                  uuid        not null references public.profiles(id) on delete cascade,
  badge_type               text        not null check (badge_type in ('bronze','prata','ouro','diamante','jedi')),
  amount_cents             integer     not null check (amount_cents > 0),
  currency                 text        not null default 'brl',
  stripe_session_id        text        not null unique,
  stripe_payment_intent_id text,
  status                   text        not null default 'paid' check (status in ('paid','refunded')),
  paid_at                  timestamptz not null default now(),
  created_at               timestamptz not null default now()
);

create index idx_donations_user_id on public.donations(user_id);
create index idx_donations_payment_intent on public.donations(stripe_payment_intent_id);

-- 4. Tabela user_badges (um selo de faixa + um selo Jedi por usuário)
create table public.user_badges (
  id               uuid        primary key default gen_random_uuid(),
  user_id          uuid        not null references public.profiles(id) on delete cascade,
  badge_type       text        not null check (badge_type in ('bronze','prata','ouro','diamante','jedi')),
  granted_at       timestamptz not null default now(),
  expires_at       timestamptz not null,
  last_donation_id uuid        references public.donations(id) on delete set null,
  updated_at       timestamptz not null default now()
);

-- Categoria: 'jedi' é independente das faixas; faixas compartilham 1 slot.
create unique index uq_user_badges_slot
  on public.user_badges (user_id, (case when badge_type = 'jedi' then 'jedi' else 'tier' end));

create trigger handle_user_badges_updated_at
  before update on public.user_badges
  for each row execute function public.handle_updated_at();

-- 5. RLS: leitura do próprio dado (ou admin); escrita só via service role
alter table public.donations   enable row level security;
alter table public.user_badges enable row level security;

create policy "Usuários veem suas doações ou admin vê todas"
  on public.donations for select to authenticated
  using (auth.uid() = user_id or public.is_current_user_admin());

create policy "Usuários veem seus selos ou admin vê todos"
  on public.user_badges for select to authenticated
  using (auth.uid() = user_id or public.is_current_user_admin());

-- 6. Função de concessão (idempotente por stripe_session_id)
--    Validade: greatest(expira_atual, agora + 1 mês) + 12 meses
--      • 1ª doação ou selo vencido → agora + 13 meses
--      • renovação antecipada       → vencimento atual + 12 meses
--    Doação de faixa menor não rebaixa selo de faixa ainda ativo.
create or replace function public.grant_donation(
  p_user_id           uuid,
  p_badge_type        text,
  p_amount_cents      integer,
  p_session_id        text,
  p_payment_intent_id text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_donation_id uuid;
  v_existing    public.user_badges%rowtype;
  v_slot_jedi   boolean := (p_badge_type = 'jedi');
  v_new_expiry  timestamptz;
  v_final_type  text := p_badge_type;
  v_rank constant text[] := array['bronze','prata','ouro','diamante'];
begin
  insert into public.donations
    (user_id, badge_type, amount_cents, stripe_session_id, stripe_payment_intent_id)
  values
    (p_user_id, p_badge_type, p_amount_cents, p_session_id, p_payment_intent_id)
  on conflict (stripe_session_id) do nothing
  returning id into v_donation_id;

  -- já processada anteriormente
  if v_donation_id is null then
    return;
  end if;

  select * into v_existing
  from public.user_badges
  where user_id = p_user_id
    and ((badge_type = 'jedi') = v_slot_jedi)
  for update;

  if found then
    v_new_expiry := greatest(v_existing.expires_at, now() + interval '1 month') + interval '12 months';

    if not v_slot_jedi
       and v_existing.expires_at > now()
       and array_position(v_rank, v_existing.badge_type) > array_position(v_rank, p_badge_type) then
      v_final_type := v_existing.badge_type;
    end if;

    update public.user_badges
      set badge_type       = v_final_type,
          expires_at       = v_new_expiry,
          last_donation_id = v_donation_id
      where id = v_existing.id;
  else
    insert into public.user_badges (user_id, badge_type, expires_at, last_donation_id)
    values (p_user_id, p_badge_type, now() + interval '13 months', v_donation_id);
  end if;
end;
$$;

-- 7. Reembolso: marca a doação e encerra o selo se foi o último concedido por ela
create or replace function public.refund_donation(p_payment_intent_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_donation public.donations%rowtype;
begin
  update public.donations
    set status = 'refunded'
    where stripe_payment_intent_id = p_payment_intent_id
      and status = 'paid'
    returning * into v_donation;

  if found then
    update public.user_badges
      set expires_at = now()
      where last_donation_id = v_donation.id
        and expires_at > now();
  end if;
end;
$$;

revoke all on function public.grant_donation(uuid, text, integer, text, text) from public, anon, authenticated;
revoke all on function public.refund_donation(text) from public, anon, authenticated;
grant execute on function public.grant_donation(uuid, text, integer, text, text) to service_role;
grant execute on function public.refund_donation(text) to service_role;
