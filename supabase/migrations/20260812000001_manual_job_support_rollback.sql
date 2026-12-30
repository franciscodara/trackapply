-- ==============================================================================
-- TrackApply - ROLLBACK: Suporte a Vagas Manuais
-- Executa ANTES do rollback APENAS se não houver vagas manuais criadas.
-- Verificar com: SELECT COUNT(*) FROM public.jobs WHERE source = 'manual';
-- ==============================================================================

-- ATENÇÃO: Se existirem vagas com linkedin_url = NULL (vagas manuais),
-- o comando SET NOT NULL abaixo irá falhar. Delete-as antes se necessário:
-- DELETE FROM public.applications WHERE job_id IN (SELECT id FROM public.jobs WHERE source = 'manual');
-- DELETE FROM public.jobs WHERE source = 'manual';

-- 1. Remover coluna source
ALTER TABLE public.jobs
  DROP COLUMN IF EXISTS source;

-- 2. Recolocar NOT NULL em linkedin_url
ALTER TABLE public.jobs
  ALTER COLUMN linkedin_url SET NOT NULL;
