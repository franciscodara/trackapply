-- ==============================================================================
-- TrackApply - ROLLBACK: Suporte multiplataforma (Indeed Brasil)
-- Executa APENAS se não houver vagas com source = 'indeed'.
-- Verificar antes com: SELECT COUNT(*) FROM public.jobs WHERE source = 'indeed';
-- ==============================================================================

-- ATENÇÃO: Se existirem vagas com source = 'indeed', a constraint CHECK abaixo
-- irá falhar. Delete-as antes se necessário:
-- DELETE FROM public.applications WHERE job_id IN (SELECT id FROM public.jobs WHERE source = 'indeed');
-- DELETE FROM public.jobs WHERE source = 'indeed';

-- 1. Remover coluna salary_info
ALTER TABLE public.jobs
  DROP COLUMN IF EXISTS salary_info;

-- 2. Remover constraint UNIQUE e coluna job_url
ALTER TABLE public.jobs
  DROP CONSTRAINT IF EXISTS jobs_job_url_key;

ALTER TABLE public.jobs
  DROP COLUMN IF EXISTS job_url;

-- 3. Restaurar constraint CHECK anterior de source
ALTER TABLE public.jobs
  DROP CONSTRAINT IF EXISTS jobs_source_check;

ALTER TABLE public.jobs
  ADD CONSTRAINT jobs_source_check
  CHECK (source IN ('linkedin', 'manual'));
