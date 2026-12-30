-- ==============================================================================
-- TrackApply - Migration: Suporte a Vagas Manuais
-- Permite adicionar vagas manualmente no Kanban, sem URL do LinkedIn
-- ==============================================================================

-- 1. Remover NOT NULL de linkedin_url para aceitar vagas sem URL do LinkedIn.
--    Registros existentes não são afetados (continuam com seus valores).
--    A constraint UNIQUE permanece: o PostgreSQL aceita múltiplos NULLs em
--    colunas UNIQUE, então vagas manuais não colidem entre si.
ALTER TABLE public.jobs
  ALTER COLUMN linkedin_url DROP NOT NULL;

-- 2. Adicionar coluna source para rastrear a origem de cada vaga.
--    DEFAULT 'linkedin' preenche todos os registros existentes automaticamente.
ALTER TABLE public.jobs
  ADD COLUMN IF NOT EXISTS source text NOT NULL DEFAULT 'linkedin'
  CHECK (source IN ('linkedin', 'manual'));
