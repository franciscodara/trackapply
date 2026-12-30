-- ==============================================================================
-- TrackApply - Migration: Suporte multiplataforma (Indeed Brasil)
-- Permite capturar vagas de múltiplas fontes (LinkedIn, Indeed BR e manual)
-- mantendo retrocompatibilidade total com clientes existentes (v1.0.6).
-- ==============================================================================
-- Obs.: nenhuma policy de RLS é alterada nesta migration.

-- 1. Ampliar constraint CHECK da coluna `source` em public.jobs
--    Remove qualquer constraint CHECK existente sobre a coluna `source`
--    (independente do nome gerado automaticamente pelo PostgreSQL).
DO $$
DECLARE
  v_constraint_name text;
BEGIN
  FOR v_constraint_name IN
    SELECT c.conname
    FROM pg_constraint c
    JOIN pg_attribute a
      ON a.attrelid = c.conrelid
     AND a.attnum = ANY (c.conkey)
    WHERE c.conrelid = 'public.jobs'::regclass
      AND c.contype = 'c'
      AND a.attname = 'source'
  LOOP
    EXECUTE format('ALTER TABLE public.jobs DROP CONSTRAINT %I', v_constraint_name);
  END LOOP;
END $$;

ALTER TABLE public.jobs
  ADD CONSTRAINT jobs_source_check
  CHECK (source IN ('linkedin', 'indeed', 'manual'));

-- 2. Adicionar coluna canônica `job_url` (multiplataforma)
ALTER TABLE public.jobs
  ADD COLUMN IF NOT EXISTS job_url text;

-- 3. Backfill seguro: copiar linkedin_url existente para job_url
UPDATE public.jobs
SET job_url = linkedin_url
WHERE job_url IS NULL
  AND linkedin_url IS NOT NULL;

-- 4. Constraint UNIQUE em `job_url` (PostgreSQL permite múltiplos NULLs,
--    mantendo vagas manuais sem colisão).
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'public.jobs'::regclass
      AND conname = 'jobs_job_url_key'
  ) THEN
    ALTER TABLE public.jobs
      ADD CONSTRAINT jobs_job_url_key UNIQUE (job_url);
  END IF;
END $$;

-- 5. Adicionar coluna opcional `salary_info` (faixa salarial capturada do Indeed BR)
ALTER TABLE public.jobs
  ADD COLUMN IF NOT EXISTS salary_info text;
