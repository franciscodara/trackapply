-- ==============================================================================
-- TrackApply - ROLLBACK: Descrição pessoal editável por candidatura
-- ==============================================================================

ALTER TABLE public.applications
  DROP COLUMN IF EXISTS description_override;
