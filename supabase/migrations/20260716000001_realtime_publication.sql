-- ==============================================================================
-- TrackApply (Job Application Tracker) - Realtime Publication Migration
-- 04. Habilitação de Supabase Realtime para tabelas do Kanban
-- ==============================================================================

-- Habilitar publicação do Supabase Realtime (postgres_changes) para inserções e atualizações
-- nas tabelas applications (filtrado pelo client por user_id via RLS) e jobs.
alter publication supabase_realtime add table public.applications;
alter publication supabase_realtime add table public.jobs;
