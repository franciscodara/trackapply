-- ==============================================================================
-- TrackApply (Job Application Tracker) - RLS Policies Migration
-- 02. Habilitação de Row Level Security e Definição de Policies
-- ==============================================================================

-- ==============================================================================
-- 1. profiles
-- ==============================================================================
alter table public.profiles enable row level security;

create policy "Usuários visualizam seu próprio profile"
  on public.profiles
  for select
  using (auth.uid() = id);

create policy "Usuários atualizam seu próprio profile"
  on public.profiles
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ==============================================================================
-- 2. stages
-- ==============================================================================
alter table public.stages enable row level security;

create policy "Usuários gerenciam suas próprias colunas do Kanban (stages)"
  on public.stages
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ==============================================================================
-- 3. jobs
-- ==============================================================================
alter table public.jobs enable row level security;

-- Leitura pública para que usuários autenticados/anon possam consultar vagas capturadas
create policy "Leitura pública de vagas (jobs)"
  on public.jobs
  for select
  using (true);

-- Nota: Nenhuma policy de INSERT/UPDATE/DELETE é definida para 'anon' ou 'authenticated'.
-- A escrita na tabela jobs é executada apenas via service_role na Edge Function capture-job.

-- ==============================================================================
-- 4. applications
-- ==============================================================================
alter table public.applications enable row level security;

create policy "Usuários gerenciam suas próprias applications"
  on public.applications
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ==============================================================================
-- 5. stage_history
-- Validação indireta por subquery via JOIN com applications
-- ==============================================================================
alter table public.stage_history enable row level security;

create policy "Usuários visualizam histórico de suas applications"
  on public.stage_history
  for select
  using (
    exists (
      select 1 from public.applications
      where applications.id = stage_history.application_id
        and applications.user_id = auth.uid()
    )
  );

create policy "Usuários inserem histórico de suas applications"
  on public.stage_history
  for insert
  with check (
    exists (
      select 1 from public.applications
      where applications.id = stage_history.application_id
        and applications.user_id = auth.uid()
    )
  );

create policy "Usuários atualizam histórico de suas applications"
  on public.stage_history
  for update
  using (
    exists (
      select 1 from public.applications
      where applications.id = stage_history.application_id
        and applications.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.applications
      where applications.id = stage_history.application_id
        and applications.user_id = auth.uid()
    )
  );

create policy "Usuários removem histórico de suas applications"
  on public.stage_history
  for delete
  using (
    exists (
      select 1 from public.applications
      where applications.id = stage_history.application_id
        and applications.user_id = auth.uid()
    )
  );

-- ==============================================================================
-- 6. skills (catálogo compartilhado de skills)
-- ==============================================================================
alter table public.skills enable row level security;

create policy "Leitura pública do catálogo de skills"
  on public.skills
  for select
  using (true);

create policy "Qualquer usuário autenticado pode adicionar novas skills ao catálogo"
  on public.skills
  for insert
  to authenticated
  with check (true);

create policy "Apenas service_role pode atualizar skills no catálogo"
  on public.skills
  for update
  to service_role
  using (true)
  with check (true);

create policy "Apenas service_role pode deletar skills do catálogo"
  on public.skills
  for delete
  to service_role
  using (true);

-- ==============================================================================
-- 7. user_skills
-- ==============================================================================
alter table public.user_skills enable row level security;

create policy "Usuários gerenciam suas próprias user_skills"
  on public.user_skills
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ==============================================================================
-- 8. job_skills
-- ==============================================================================
alter table public.job_skills enable row level security;

create policy "Leitura pública das skills exigidas por uma vaga"
  on public.job_skills
  for select
  using (true);

create policy "Usuários inserem job_skills se possuem candidatura para a vaga"
  on public.job_skills
  for insert
  to authenticated
  with check (
    exists (
      select 1 from public.applications
      where applications.job_id = job_skills.job_id
        and applications.user_id = auth.uid()
    )
  );

create policy "Usuários removem job_skills se possuem candidatura para a vaga"
  on public.job_skills
  for delete
  to authenticated
  using (
    exists (
      select 1 from public.applications
      where applications.job_id = job_skills.job_id
        and applications.user_id = auth.uid()
    )
  );

-- ==============================================================================
-- 9. contacts
-- ==============================================================================
alter table public.contacts enable row level security;

create policy "Usuários gerenciam os contatos de suas candidaturas"
  on public.contacts
  for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
