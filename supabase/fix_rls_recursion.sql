-- ============================================================
-- HOTFIX: Corrige recursão infinita nas políticas RLS
-- Execute este script completo no SQL Editor do Supabase
-- ============================================================

-- PASSO 1: Remove as policies problemáticas que causam recursão
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all subscriptions" ON public.subscriptions;
DROP POLICY IF EXISTS "Admins can view all contact messages" ON public.contact_messages;
DROP POLICY IF EXISTS "Admins can delete contact messages" ON public.contact_messages;

-- PASSO 2: Cria uma função auxiliar com SECURITY DEFINER
-- Esta função roda com permissões elevadas e bypassa o RLS,
-- evitando a recursão ao checar is_admin dentro de uma policy de profiles.
CREATE OR REPLACE FUNCTION public.is_current_user_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
    SELECT COALESCE(
        (SELECT is_admin FROM public.profiles WHERE id = auth.uid()),
        false
    );
$$;

-- PASSO 3: Recria as policies usando a função auxiliar (sem recursão)

-- Profiles: usuário lê apenas o próprio perfil; admin lê todos
CREATE POLICY "Admins can view all profiles"
ON public.profiles FOR SELECT
TO authenticated
USING (auth.uid() = id OR public.is_current_user_admin());

-- Subscriptions: usuário lê apenas a própria; admin lê todas
CREATE POLICY "Admins can view all subscriptions"
ON public.subscriptions FOR SELECT
TO authenticated
USING (auth.uid() = user_id OR public.is_current_user_admin());

-- Contact Messages: apenas admin pode visualizar
CREATE POLICY "Admins can view all contact messages"
ON public.contact_messages FOR SELECT
TO authenticated
USING (public.is_current_user_admin());

-- Contact Messages: apenas admin pode deletar
CREATE POLICY "Admins can delete contact messages"
ON public.contact_messages FOR DELETE
TO authenticated
USING (public.is_current_user_admin());

-- Confirma que o usuário admin está marcado corretamente
-- Substitua <SEU_USER_UUID> pelo UUID do usuário admin em auth.users
UPDATE public.profiles SET is_admin = true WHERE id = '<SEU_USER_UUID>';
