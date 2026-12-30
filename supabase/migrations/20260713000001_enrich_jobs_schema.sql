-- ==============================================================================
-- TrackApply (Job Application Tracker) - Schema Enrichment Migration
-- Adiciona colunas de metadados extras na tabela `jobs` capturados do LinkedIn
-- ==============================================================================

alter table public.jobs
  add column if not exists workplace_type text,
  add column if not exists employment_type text,
  add column if not exists posted_time_ago text,
  add column if not exists applicants_info text,
  add column if not exists apply_type text,
  add column if not exists apply_url text;
