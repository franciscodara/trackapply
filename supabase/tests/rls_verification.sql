-- ==============================================================================
-- TrackApply (Job Application Tracker) - RLS Verification Tests
-- Teste de Isolamento de Row Level Security (RLS)
-- ==============================================================================
-- Este script pode ser executado em um ambiente de desenvolvimento/teste ou via
-- pgTAP / psql com role 'authenticated' para validar as policies implementadas.

begin;

-- 1. Criação de dois usuários simulados no auth.users (dispara handle_new_user)
insert into auth.users (id, raw_user_meta_data)
values
  ('11111111-1111-1111-1111-111111111111'::uuid, '{"full_name": "Usuário Alice"}'::jsonb),
  ('22222222-2222-2222-2222-222222222222'::uuid, '{"full_name": "Usuário Bob"}'::jsonb);

-- Verificar que handle_new_user criou 8 stages para cada usuário
-- (deve retornar 8 para Alice e 8 para Bob como admin/service_role)
select user_id, count(*) as stage_count
from public.stages
where user_id in ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222')
group by user_id;

-- 2. SIMULAÇÃO: SESSÃO COMO ALICE ('11111111-1111-1111-1111-111111111111')
set local role authenticated;
set local request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';

-- Alice consegue ler seu próprio profile
select * from public.profiles where id = '11111111-1111-1111-1111-111111111111';

-- Alice NÃO deve conseguir ler o profile de Bob (deve retornar 0 linhas)
select * from public.profiles where id = '22222222-2222-2222-2222-222222222222';

-- Alice NÃO deve conseguir ler as colunas de Kanban (stages) de Bob (deve retornar 0 linhas)
select * from public.stages where user_id = '22222222-2222-2222-2222-222222222222';

-- 3. SIMULAÇÃO DE TENTATIVA DE INJEÇÃO EM JOBS POR USUÁRIO AUTENTICADO
-- Deve ser bloqueada (nenhuma policy de INSERT/UPDATE em jobs para 'authenticated')
do $$
begin
  insert into public.jobs (id, linkedin_url, title, company_name)
  values ('33333333-3333-3333-3333-333333333333', 'https://linkedin.com/jobs/view/999', 'Fake Job', 'Fake Corp');
  raise exception 'FALHA DE SEGURANÇA: Usuário autenticado conseguiu inserir em jobs!';
exception
  when insufficient_privilege then
    raise notice 'SUCESSO: Escrita em jobs bloqueada para role authenticated conforme esperado.';
end;
$$;

rollback;
