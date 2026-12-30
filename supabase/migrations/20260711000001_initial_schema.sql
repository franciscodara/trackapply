-- ==============================================================================
-- TrackApply (Job Application Tracker) - Initial Schema Migration
-- 01. Criação das Tabelas, Índices, Funções e Triggers de Onboarding
-- ==============================================================================

-- Habilitar extensão pgcrypto se necessário (gen_random_uuid)
create extension if not exists "pgcrypto";

-- ==============================================================================
-- 1. TABELA: profiles (extensão de auth.users)
-- ==============================================================================
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  plan text not null default 'free' check (plan in ('free', 'pro')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ==============================================================================
-- 2. TABELA: stages (colunas do Kanban por usuário)
-- ==============================================================================
create table public.stages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  "order" integer not null,
  is_terminal boolean not null default false,
  created_at timestamptz not null default now()
);

-- ==============================================================================
-- 3. TABELA: jobs (vagas capturadas do LinkedIn)
-- ==============================================================================
create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  linkedin_url text not null unique,
  title text not null,
  company_name text not null,
  location text,
  description_raw text,
  captured_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ==============================================================================
-- 4. TABELA: applications (candidaturas - card que trafega no Kanban)
-- ==============================================================================
create table public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete cascade,
  stage_id uuid not null references public.stages(id),
  notes text,
  applied_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ==============================================================================
-- 5. TABELA: stage_history (auditoria das movimentações no Kanban)
-- ==============================================================================
create table public.stage_history (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  from_stage_id uuid references public.stages(id) on delete set null,
  to_stage_id uuid not null references public.stages(id),
  changed_at timestamptz not null default now()
);

-- ==============================================================================
-- 6. TABELA: skills (catálogo compartilhado e normalizado)
-- ==============================================================================
create table public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

-- ==============================================================================
-- 7. TABELA: user_skills (skills vinculadas ao perfil do usuário)
-- ==============================================================================
create table public.user_skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  skill_id uuid not null references public.skills(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint user_skills_user_skill_key unique (user_id, skill_id)
);

-- ==============================================================================
-- 8. TABELA: job_skills (skills exigidas por uma vaga)
-- ==============================================================================
create table public.job_skills (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  skill_id uuid not null references public.skills(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint job_skills_job_skill_key unique (job_id, skill_id)
);

-- ==============================================================================
-- 9. TABELA: contacts (pessoas envolvidas no processo seletivo)
-- ==============================================================================
create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  role text not null,
  email text,
  phone text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ==============================================================================
-- ÍNDICES SOLICITADOS
-- ==============================================================================
create index if not exists idx_applications_user_stage
  on public.applications(user_id, stage_id);

create index if not exists idx_stage_history_app_changed
  on public.stage_history(application_id, changed_at);

create index if not exists idx_contacts_application_id
  on public.contacts(application_id);

-- Nota: Os índices únicos para jobs(linkedin_url), user_skills(user_id, skill_id),
-- job_skills(job_id, skill_id) e skills(name) são criados automaticamente pelas constraints UNIQUE.

-- ==============================================================================
-- FUNÇÃO SQL: match_score(p_user_id, p_job_id)
-- Calcula percentual de match entre skills do usuário e skills da vaga
-- ==============================================================================
create or replace function public.match_score(p_user_id uuid, p_job_id uuid)
returns numeric as $$
  select case
    when count(js.skill_id) = 0 then null
    else round(
      100.0 * count(us.skill_id) / count(js.skill_id), 1
    )
  end
  from public.job_skills js
  left join public.user_skills us
    on us.skill_id = js.skill_id and us.user_id = p_user_id
  where js.job_id = p_job_id;
$$ language sql stable set search_path = public;

-- ==============================================================================
-- TRIGGER & FUNÇÃO: handle_updated_at()
-- Atualiza automaticamente a coluna updated_at em alterações
-- ==============================================================================
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql set search_path = public;

create trigger handle_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

create trigger handle_jobs_updated_at
  before update on public.jobs
  for each row execute function public.handle_updated_at();

create trigger handle_applications_updated_at
  before update on public.applications
  for each row execute function public.handle_updated_at();

create trigger handle_contacts_updated_at
  before update on public.contacts
  for each row execute function public.handle_updated_at();

-- ==============================================================================
-- TRIGGER & FUNÇÃO: handle_new_user()
-- Popula automaticamente perfil e as 8 colunas padrão em stages ao criar user
-- ==============================================================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  -- 1. Inserir perfil na tabela profiles
  insert into public.profiles (id, full_name, plan)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    'free'
  );

  -- 2. Inserir as 8 colunas padrão na tabela stages
  insert into public.stages (user_id, name, "order", is_terminal)
  values
    (new.id, 'Vagas', 1, false),
    (new.id, 'Selecionadas', 2, false),
    (new.id, 'Aplicadas', 3, false),
    (new.id, 'Entrevista com RH', 4, false),
    (new.id, 'Entrevista técnica', 5, false),
    (new.id, 'Entrevista com cliente', 6, false),
    (new.id, 'Aprovado', 7, true),
    (new.id, 'Recusada', 8, true);

  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
