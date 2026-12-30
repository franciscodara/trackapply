-- ==============================================================================
-- TrackApply — ROLLBACK: RPCs administrativas do painel /admin
-- ==============================================================================
-- Nota: public.is_current_user_admin() é preservada intencionalmente porque é
-- dependência direta das policies RLS em profiles, donations, user_badges e
-- contact_messages.
-- ==============================================================================

DROP FUNCTION IF EXISTS public.admin_list_users(text, text, text, text, integer, integer);
DROP FUNCTION IF EXISTS public.admin_list_users();
DROP FUNCTION IF EXISTS public.admin_get_overview_metrics();

DROP INDEX IF EXISTS public.idx_user_badges_user_expires;
DROP INDEX IF EXISTS public.idx_profiles_created_at;
