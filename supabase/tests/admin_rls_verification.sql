-- ==============================================================================
-- TrackApply — Verificação de Segurança & RLS das RPCs Administrativas
-- ==============================================================================
-- Executar no SQL Editor do Supabase ou via psql APÓS aplicar a migration
-- 20261230000002_admin_dashboard_rpcs.sql.
-- Roda integralmente dentro de BEGIN ... ROLLBACK (não persiste dados).
-- ==============================================================================

BEGIN;

-- 1. Criar dois usuários fictícios (dispara handle_new_user)
INSERT INTO auth.users (id, email, raw_user_meta_data)
VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'::uuid, 'alice.admin.test@example.com', '{"full_name": "Alice Admin"}'::jsonb),
  ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'::uuid, 'bob.user.test@example.com',    '{"full_name": "Bob Comum"}'::jsonb);

UPDATE public.profiles
SET is_admin = true
WHERE id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'::uuid;

UPDATE public.profiles
SET is_admin = false
WHERE id = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'::uuid;

-- Criar uma mensagem de contato de Bob para validar isolamento
INSERT INTO public.contact_messages (user_id, user_email, message)
VALUES ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb'::uuid, 'bob.user.test@example.com', 'Mensagem de teste RLS');

-- 2. Testar como Bob (usuário autenticado NÃO-admin)
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claim.sub = 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';

DO $$
DECLARE
  v_count bigint;
BEGIN
  -- 2a. admin_get_overview_metrics DEVE falhar com 42501
  BEGIN
    PERFORM public.admin_get_overview_metrics();
    RAISE EXCEPTION 'FALHA DE SEGURANÇA: Bob (não-admin) conseguiu chamar admin_get_overview_metrics()!';
  EXCEPTION
    WHEN insufficient_privilege THEN
      RAISE NOTICE 'OK: admin_get_overview_metrics() bloqueou usuário não-admin (42501).';
  END;

  -- 2b. admin_list_users DEVE falhar com 42501
  BEGIN
    PERFORM * FROM public.admin_list_users();
    RAISE EXCEPTION 'FALHA DE SEGURANÇA: Bob (não-admin) conseguiu chamar admin_list_users()!';
  EXCEPTION
    WHEN insufficient_privilege THEN
      RAISE NOTICE 'OK: admin_list_users() bloqueou usuário não-admin (42501).';
  END;

  -- 2c. RLS de profiles continua isolando Alice de Bob
  SELECT COUNT(*) INTO v_count
  FROM public.profiles
  WHERE id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'::uuid;

  IF v_count <> 0 THEN
    RAISE EXCEPTION 'FALHA DE SEGURANÇA: Bob conseguiu ler o profile de Alice (% linha(s))!', v_count;
  END IF;
  RAISE NOTICE 'OK: RLS de profiles bloqueou leitura de outro usuário.';

  -- 2d. RLS de contact_messages continua restrito a admin
  SELECT COUNT(*) INTO v_count
  FROM public.contact_messages;

  IF v_count <> 0 THEN
    RAISE EXCEPTION 'FALHA DE SEGURANÇA: Bob conseguiu ler contact_messages (% linha(s))!', v_count;
  END IF;
  RAISE NOTICE 'OK: RLS de contact_messages bloqueou usuário não-admin.';
END $$;

-- 3. Testar como role anon (NÃO autenticado)
RESET ROLE;
SET LOCAL ROLE anon;
SET LOCAL request.jwt.claim.sub = '';

DO $$
BEGIN
  BEGIN
    PERFORM public.admin_get_overview_metrics();
    RAISE EXCEPTION 'FALHA DE SEGURANÇA: anon conseguiu chamar admin_get_overview_metrics()!';
  EXCEPTION
    WHEN insufficient_privilege THEN
      RAISE NOTICE 'OK: admin_get_overview_metrics() bloqueou anon.';
  END;

  BEGIN
    PERFORM * FROM public.admin_list_users();
    RAISE EXCEPTION 'FALHA DE SEGURANÇA: anon conseguiu chamar admin_list_users()!';
  EXCEPTION
    WHEN insufficient_privilege THEN
      RAISE NOTICE 'OK: admin_list_users() bloqueou anon.';
  END;
END $$;

-- 4. Testar como Alice (usuário autenticado ADMIN)
RESET ROLE;
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claim.sub = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';

DO $$
DECLARE
  v_metrics jsonb;
  v_page_rows bigint;
  v_total_count bigint;
  v_search_rows bigint;
  v_search_total bigint;
BEGIN
  v_metrics := public.admin_get_overview_metrics();
  IF (v_metrics->>'total_users')::bigint < 2 THEN
    RAISE EXCEPTION 'FALHA: admin_get_overview_metrics() retornou total_users inválido: %', v_metrics->>'total_users';
  END IF;
  IF (v_metrics->'user_filter_counts'->>'admins')::bigint < 1 THEN
    RAISE EXCEPTION 'FALHA: user_filter_counts.admins inválido: %', v_metrics->'user_filter_counts'->>'admins';
  END IF;
  RAISE NOTICE 'OK: admin_get_overview_metrics() retornou métricas e user_filter_counts para admin (total_users=%).', v_metrics->>'total_users';

  -- 4a. Paginação: page_size = 1 deve retornar exatamente 1 linha com total_count >= 2
  SELECT COUNT(*), COALESCE(MAX(t.total_count), 0)
  INTO v_page_rows, v_total_count
  FROM public.admin_list_users(p_page := 1, p_page_size := 1) t;

  IF v_page_rows <> 1 OR v_total_count < 2 THEN
    RAISE EXCEPTION 'FALHA: paginação inválida (rows=%, total_count=%).', v_page_rows, v_total_count;
  END IF;
  RAISE NOTICE 'OK: paginação server-side retornou 1 linha com total_count=% (p_page_size=1).', v_total_count;

  -- 4b. Busca + filtro: procurar e-mail de Alice com filtro 'admins'
  SELECT COUNT(*), COALESCE(MAX(t.total_count), 0)
  INTO v_search_rows, v_search_total
  FROM public.admin_list_users(p_search := 'alice.admin.test', p_filter := 'admins') t;

  IF v_search_rows <> 1 OR v_search_total <> 1 THEN
    RAISE EXCEPTION 'FALHA: busca+filtro inválidos (rows=%, total_count=%).', v_search_rows, v_search_total;
  END IF;
  RAISE NOTICE 'OK: busca + filtro server-side retornaram exatamente 1 admin (Alice).';
END $$;

ROLLBACK;
