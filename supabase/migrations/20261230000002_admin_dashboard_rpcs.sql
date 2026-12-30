-- ==============================================================================
-- TrackApply — Migration: RPCs administrativas seguras para o painel /admin
-- ==============================================================================
-- Expõe métricas agregadas do sistema e lista de usuários paginada server-side
-- (incluindo e-mail e último acesso vindos de auth.users) SEM enfraquecer as
-- policies RLS de applications, stages, contacts, application_notes, donations
-- ou user_badges.
--
-- Segurança:
--   1. Todas as RPCs usam SECURITY DEFINER + SET search_path = public.
--   2. Validação explícita de admin na primeira linha (ERRCODE 42501).
--   3. REVOKE ALL de PUBLIC/anon; GRANT EXECUTE apenas para authenticated/service_role.
--   4. Busca, filtro, ordenação e paginação server-side (evita limite de 1000
--      linhas do PostgREST e previne SQL injection sem SQL dinâmico).
-- ==============================================================================

-- 0. Índices auxiliares idempotentes para performance em bases maiores
CREATE INDEX IF NOT EXISTS idx_user_badges_user_expires
  ON public.user_badges(user_id, expires_at);

CREATE INDEX IF NOT EXISTS idx_profiles_created_at
  ON public.profiles(created_at DESC);

-- 1. Garantir função auxiliar is_current_user_admin() versionada nas migrations
CREATE OR REPLACE FUNCTION public.is_current_user_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT p.is_admin FROM public.profiles p WHERE p.id = auth.uid()),
    false
  );
$$;

REVOKE ALL ON FUNCTION public.is_current_user_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_current_user_admin() TO authenticated, service_role;

-- 2. Métricas gerais, contadores globais de filtro e histórico recente de doações
CREATE OR REPLACE FUNCTION public.admin_get_overview_metrics()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
DECLARE
  v_result jsonb;
BEGIN
  IF NOT public.is_current_user_admin() THEN
    RAISE EXCEPTION 'Acesso negado: requer permissão de administrador'
      USING ERRCODE = '42501';
  END IF;

  WITH user_applied_anchor AS (
    SELECT DISTINCT ON (s.user_id)
      s.user_id,
      s."order" AS applied_order
    FROM public.stages s
    WHERE s.name ~* '(aplicad|candidatad|enviad)'
    ORDER BY s.user_id, s."order" ASC
  ),
  user_stats AS (
    SELECT
      COUNT(*)::bigint AS total_users,
      COUNT(*) FILTER (
        WHERE COALESCE(au.created_at, p.created_at) >= now() - interval '7 days'
      )::bigint AS new_users_7d,
      COUNT(*) FILTER (
        WHERE COALESCE(au.created_at, p.created_at) >= now() - interval '30 days'
      )::bigint AS new_users_30d,
      COUNT(*) FILTER (
        WHERE au.last_sign_in_at >= now() - interval '7 days'
      )::bigint AS active_users_7d,
      COUNT(*) FILTER (
        WHERE au.last_sign_in_at >= now() - interval '30 days'
      )::bigint AS active_users_30d,
      COUNT(*) FILTER (
        WHERE au.last_sign_in_at IS NULL
          OR au.last_sign_in_at < now() - interval '30 days'
      )::bigint AS inactive_users_30d,
      COUNT(*) FILTER (
        WHERE COALESCE(p.is_admin, false)
      )::bigint AS admin_users,
      COUNT(*) FILTER (
        WHERE EXISTS (
          SELECT 1 FROM public.applications a WHERE a.user_id = p.id
        )
      )::bigint AS users_with_apps,
      COUNT(*) FILTER (
        WHERE EXISTS (
          SELECT 1 FROM public.user_badges ub
          WHERE ub.user_id = p.id AND ub.expires_at > now()
        )
        OR EXISTS (
          SELECT 1 FROM public.donations d
          WHERE d.user_id = p.id AND d.status = 'paid'
        )
      )::bigint AS users_donors
    FROM public.profiles p
    LEFT JOIN auth.users au ON au.id = p.id
  ),
  job_stats AS (
    SELECT
      COUNT(*)::bigint AS total_jobs,
      COUNT(*) FILTER (
        WHERE j.created_at >= now() - interval '7 days'
      )::bigint AS jobs_7d,
      COUNT(*) FILTER (WHERE j.source = 'linkedin')::bigint AS linkedin_jobs,
      COUNT(*) FILTER (WHERE j.source = 'indeed')::bigint AS indeed_jobs,
      COUNT(*) FILTER (WHERE j.source = 'manual')::bigint AS manual_jobs
    FROM public.jobs j
  ),
  app_stats AS (
    SELECT
      COUNT(*)::bigint AS total_applications,
      COUNT(*) FILTER (
        WHERE (
          a.applied_at IS NOT NULL
          OR (ua.applied_order IS NOT NULL AND s."order" >= ua.applied_order)
          OR (
            ua.applied_order IS NULL
            AND s.id IS NOT NULL
            AND (
              s.is_terminal
              OR s.name !~* '(vaga|desejo|nova|selecionad|triagem|review|salva|backlog)'
            )
          )
        )
      )::bigint AS applied_applications,
      COUNT(*) FILTER (
        WHERE a.created_at >= now() - interval '7 days'
      )::bigint AS applications_7d
    FROM public.applications a
    LEFT JOIN public.stages s ON s.id = a.stage_id
    LEFT JOIN user_applied_anchor ua ON ua.user_id = a.user_id
  ),
  badge_stats AS (
    SELECT
      COUNT(DISTINCT ub.user_id)::bigint AS active_donors,
      COUNT(*) FILTER (WHERE ub.badge_type = 'bronze')::bigint AS bronze,
      COUNT(*) FILTER (WHERE ub.badge_type = 'prata')::bigint AS prata,
      COUNT(*) FILTER (WHERE ub.badge_type = 'ouro')::bigint AS ouro,
      COUNT(*) FILTER (WHERE ub.badge_type = 'diamante')::bigint AS diamante,
      COUNT(*) FILTER (WHERE ub.badge_type = 'jedi')::bigint AS jedi
    FROM public.user_badges ub
    WHERE ub.expires_at > now()
  ),
  donation_stats AS (
    SELECT
      COALESCE(SUM(d.amount_cents) FILTER (WHERE d.status = 'paid'), 0)::bigint AS total_donated_cents,
      COUNT(*) FILTER (WHERE d.status = 'paid')::bigint AS donations_count
    FROM public.donations d
  ),
  message_stats AS (
    SELECT COUNT(*)::bigint AS total_messages
    FROM public.contact_messages
  ),
  recent_donations_cte AS (
    SELECT
      COALESCE(
        jsonb_agg(
          jsonb_build_object(
            'id', rd.id,
            'user_id', rd.user_id,
            'full_name', rd.full_name,
            'email', rd.email,
            'badge_type', rd.badge_type,
            'amount_cents', rd.amount_cents,
            'currency', rd.currency,
            'status', rd.status,
            'paid_at', rd.paid_at
          )
          ORDER BY rd.paid_at DESC
        ),
        '[]'::jsonb
      ) AS items
    FROM (
      SELECT
        d.id,
        d.user_id,
        p.full_name::text AS full_name,
        au.email::text AS email,
        d.badge_type::text AS badge_type,
        d.amount_cents,
        d.currency::text AS currency,
        d.status::text AS status,
        d.paid_at
      FROM public.donations d
      LEFT JOIN public.profiles p ON p.id = d.user_id
      LEFT JOIN auth.users au ON au.id = d.user_id
      ORDER BY d.paid_at DESC
      LIMIT 15
    ) rd
  )
  SELECT jsonb_build_object(
    'total_users', us.total_users,
    'new_users_7d', us.new_users_7d,
    'new_users_30d', us.new_users_30d,
    'active_users_7d', us.active_users_7d,
    'active_users_30d', us.active_users_30d,
    'user_filter_counts', jsonb_build_object(
      'all', us.total_users,
      'donors', us.users_donors,
      'with_apps', us.users_with_apps,
      'active_7d', us.active_users_7d,
      'inactive_30d', us.inactive_users_30d,
      'admins', us.admin_users
    ),
    'total_jobs', js.total_jobs,
    'jobs_7d', js.jobs_7d,
    'jobs_by_source', jsonb_build_object(
      'linkedin', js.linkedin_jobs,
      'indeed', js.indeed_jobs,
      'manual', js.manual_jobs
    ),
    'total_applications', aps.total_applications,
    'applied_applications', aps.applied_applications,
    'applications_7d', aps.applications_7d,
    'active_donors', bs.active_donors,
    'total_donated_cents', ds.total_donated_cents,
    'donations_count', ds.donations_count,
    'badges_by_type', jsonb_build_object(
      'bronze', bs.bronze,
      'prata', bs.prata,
      'ouro', bs.ouro,
      'diamante', bs.diamante,
      'jedi', bs.jedi
    ),
    'total_messages', ms.total_messages,
    'recent_donations', rdc.items
  )
  INTO v_result
  FROM user_stats us
  CROSS JOIN job_stats js
  CROSS JOIN app_stats aps
  CROSS JOIN badge_stats bs
  CROSS JOIN donation_stats ds
  CROSS JOIN message_stats ms
  CROSS JOIN recent_donations_cte rdc;

  RETURN v_result;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_get_overview_metrics() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_get_overview_metrics() TO authenticated, service_role;

-- 3. Remover assinatura antiga (0 args) para evitar conflito de overload no PostgREST
DROP FUNCTION IF EXISTS public.admin_list_users();

-- 4. Lista detalhada de usuários paginada, filtrada e ordenada server-side
CREATE OR REPLACE FUNCTION public.admin_list_users(
  p_search text DEFAULT '',
  p_filter text DEFAULT 'all',
  p_sort_by text DEFAULT 'created_at',
  p_sort_dir text DEFAULT 'desc',
  p_page integer DEFAULT 1,
  p_page_size integer DEFAULT 20
)
RETURNS TABLE (
  user_id uuid,
  full_name text,
  email text,
  is_admin boolean,
  created_at timestamptz,
  last_sign_in_at timestamptz,
  total_applications bigint,
  applied_applications bigint,
  active_badges text[],
  total_donated_cents bigint,
  total_count bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
DECLARE
  v_search text := NULLIF(btrim(COALESCE(p_search, '')), '');
  v_escaped_search text := CASE
    WHEN v_search IS NULL THEN NULL
    ELSE replace(replace(replace(v_search, '\', '\\'), '%', '\%'), '_', '\_')
  END;
  v_filter text := CASE
    WHEN p_filter IN ('all', 'donors', 'with_apps', 'active_7d', 'inactive_30d', 'admins')
      THEN p_filter
    ELSE 'all'
  END;
  v_sort_by text := CASE
    WHEN p_sort_by IN ('name', 'created_at', 'last_sign_in_at', 'total_applications', 'applied_applications', 'total_donated_cents')
      THEN p_sort_by
    ELSE 'created_at'
  END;
  v_sort_dir text := CASE
    WHEN lower(COALESCE(p_sort_dir, 'desc')) = 'asc' THEN 'asc'
    ELSE 'desc'
  END;
  v_page integer := GREATEST(1, COALESCE(p_page, 1));
  v_page_size integer := LEAST(100, GREATEST(1, COALESCE(p_page_size, 20)));
  v_offset integer := (v_page - 1) * v_page_size;
BEGIN
  IF NOT public.is_current_user_admin() THEN
    RAISE EXCEPTION 'Acesso negado: requer permissão de administrador'
      USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
  WITH user_applied_anchor AS (
    SELECT DISTINCT ON (s.user_id)
      s.user_id,
      s."order" AS applied_order
    FROM public.stages s
    WHERE s.name ~* '(aplicad|candidatad|enviad)'
    ORDER BY s.user_id, s."order" ASC
  ),
  app_stats AS (
    SELECT
      a.user_id,
      COUNT(*)::bigint AS total_applications,
      COUNT(*) FILTER (
        WHERE (
          a.applied_at IS NOT NULL
          OR (ua.applied_order IS NOT NULL AND s."order" >= ua.applied_order)
          OR (
            ua.applied_order IS NULL
            AND s.id IS NOT NULL
            AND (
              s.is_terminal
              OR s.name !~* '(vaga|desejo|nova|selecionad|triagem|review|salva|backlog)'
            )
          )
        )
      )::bigint AS applied_applications
    FROM public.applications a
    LEFT JOIN public.stages s ON s.id = a.stage_id
    LEFT JOIN user_applied_anchor ua ON ua.user_id = a.user_id
    GROUP BY a.user_id
  ),
  badge_stats AS (
    SELECT
      ub.user_id,
      ARRAY_AGG(
        ub.badge_type::text
        ORDER BY CASE ub.badge_type
          WHEN 'diamante' THEN 1
          WHEN 'ouro' THEN 2
          WHEN 'prata' THEN 3
          WHEN 'bronze' THEN 4
          WHEN 'jedi' THEN 5
          ELSE 99
        END
      )::text[] AS active_badges
    FROM public.user_badges ub
    WHERE ub.expires_at > now()
    GROUP BY ub.user_id
  ),
  don_stats AS (
    SELECT
      d.user_id,
      COALESCE(SUM(d.amount_cents), 0)::bigint AS total_donated_cents
    FROM public.donations d
    WHERE d.status = 'paid'
    GROUP BY d.user_id
  ),
  base_users AS (
    SELECT
      p.id::uuid AS user_id,
      p.full_name::text AS full_name,
      au.email::text AS email,
      COALESCE(p.is_admin, false)::boolean AS is_admin,
      COALESCE(au.created_at, p.created_at)::timestamptz AS created_at,
      au.last_sign_in_at::timestamptz AS last_sign_in_at,
      COALESCE(ast.total_applications, 0)::bigint AS total_applications,
      COALESCE(ast.applied_applications, 0)::bigint AS applied_applications,
      COALESCE(bs.active_badges, ARRAY[]::text[])::text[] AS active_badges,
      COALESCE(ds.total_donated_cents, 0)::bigint AS total_donated_cents
    FROM public.profiles p
    LEFT JOIN auth.users au ON au.id = p.id
    LEFT JOIN app_stats ast ON ast.user_id = p.id
    LEFT JOIN badge_stats bs ON bs.user_id = p.id
    LEFT JOIN don_stats ds ON ds.user_id = p.id
  ),
  filtered_users AS (
    SELECT bu.*
    FROM base_users bu
    WHERE (
      v_escaped_search IS NULL
      OR COALESCE(bu.full_name, '') ILIKE '%' || v_escaped_search || '%' ESCAPE '\'
      OR COALESCE(bu.email, '') ILIKE '%' || v_escaped_search || '%' ESCAPE '\'
    )
    AND CASE v_filter
      WHEN 'donors' THEN (array_length(bu.active_badges, 1) > 0 OR bu.total_donated_cents > 0)
      WHEN 'with_apps' THEN bu.total_applications > 0
      WHEN 'active_7d' THEN bu.last_sign_in_at >= now() - interval '7 days'
      WHEN 'inactive_30d' THEN (bu.last_sign_in_at IS NULL OR bu.last_sign_in_at < now() - interval '30 days')
      WHEN 'admins' THEN bu.is_admin
      ELSE true
    END
  )
  SELECT
    fu.user_id,
    fu.full_name,
    fu.email,
    fu.is_admin,
    fu.created_at,
    fu.last_sign_in_at,
    fu.total_applications,
    fu.applied_applications,
    fu.active_badges,
    fu.total_donated_cents,
    COUNT(*) OVER()::bigint AS total_count
  FROM filtered_users fu
  ORDER BY
    CASE WHEN v_sort_by = 'name' AND v_sort_dir = 'asc'
      THEN lower(COALESCE(NULLIF(btrim(fu.full_name), ''), fu.email, ''))
    END ASC,
    CASE WHEN v_sort_by = 'name' AND v_sort_dir = 'desc'
      THEN lower(COALESCE(NULLIF(btrim(fu.full_name), ''), fu.email, ''))
    END DESC,
    CASE WHEN v_sort_by = 'created_at' AND v_sort_dir = 'asc'
      THEN fu.created_at
    END ASC,
    CASE WHEN v_sort_by = 'created_at' AND v_sort_dir = 'desc'
      THEN fu.created_at
    END DESC,
    CASE WHEN v_sort_by = 'last_sign_in_at' AND v_sort_dir = 'asc'
      THEN fu.last_sign_in_at
    END ASC NULLS FIRST,
    CASE WHEN v_sort_by = 'last_sign_in_at' AND v_sort_dir = 'desc'
      THEN fu.last_sign_in_at
    END DESC NULLS LAST,
    CASE WHEN v_sort_by = 'total_applications' AND v_sort_dir = 'asc'
      THEN fu.total_applications
    END ASC,
    CASE WHEN v_sort_by = 'total_applications' AND v_sort_dir = 'desc'
      THEN fu.total_applications
    END DESC,
    CASE WHEN v_sort_by = 'applied_applications' AND v_sort_dir = 'asc'
      THEN fu.applied_applications
    END ASC,
    CASE WHEN v_sort_by = 'applied_applications' AND v_sort_dir = 'desc'
      THEN fu.applied_applications
    END DESC,
    CASE WHEN v_sort_by = 'total_donated_cents' AND v_sort_dir = 'asc'
      THEN fu.total_donated_cents
    END ASC,
    CASE WHEN v_sort_by = 'total_donated_cents' AND v_sort_dir = 'desc'
      THEN fu.total_donated_cents
    END DESC,
    fu.created_at DESC,
    fu.user_id ASC
  LIMIT v_page_size
  OFFSET v_offset;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_list_users(text, text, text, text, integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_users(text, text, text, text, integer, integer) TO authenticated, service_role;
