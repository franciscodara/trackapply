-- ==============================================================================
-- TrackApply - Migration: Descrição pessoal editável por candidatura
-- Permite ao usuário editar/limpar a descrição exibida de uma candidatura sem
-- alterar public.jobs.description_raw (compartilhada e usada na extração de skills).
-- ==============================================================================
-- Segurança (RLS):
-- public.applications já possui RLS habilitado com a policy:
--   "Usuários gerenciam suas próprias applications"
--   FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id)
-- Portanto, description_override é estritamente isolado por usuário.
-- A tabela public.jobs permanece sem escrita direta pelo client.

ALTER TABLE public.applications
  ADD COLUMN IF NOT EXISTS description_override text;

COMMENT ON COLUMN public.applications.description_override IS
  'Descrição pessoal editada pelo usuário apenas para exibição desta candidatura. Não altera public.jobs.description_raw nem o processo de extração de skills/cálculo de match.';

-- ==============================================================================
-- Verificação manual de RLS (executar como usuário B autenticado no SQL Editor):
-- Deve retornar 0 linhas ao consultar ou atualizar application do usuário A:
--
--   SELECT id, description_override
--   FROM public.applications
--   WHERE id = '<application_id_do_usuario_A>';
--
--   UPDATE public.applications
--   SET description_override = 'teste'
--   WHERE id = '<application_id_do_usuario_A>';
-- ==============================================================================
