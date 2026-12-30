-- Adiciona a coluna is_admin na tabela profiles (se não existir)
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT false;

-- Cria a tabela contact_messages
CREATE TABLE IF NOT EXISTS public.contact_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Configurações RLS para contact_messages
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- 1. Qualquer usuário autenticado pode inserir suas próprias mensagens
CREATE POLICY "Users can insert their own contact messages"
ON public.contact_messages FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- 2. Apenas admins podem ver as mensagens
CREATE POLICY "Admins can view all contact messages"
ON public.contact_messages FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
);

-- 3. Apenas admins podem deletar as mensagens
CREATE POLICY "Admins can delete contact messages"
ON public.contact_messages FOR DELETE
TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM public.profiles 
        WHERE profiles.id = auth.uid() AND profiles.is_admin = true
    )
);

-- Modifica as políticas de profiles para permitir que admins leiam todos os profiles
-- Primeiro, vamos garantir que a policy não exista antes de criar para não dar erro
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'profiles' AND policyname = 'Admins can view all profiles'
    ) THEN
        CREATE POLICY "Admins can view all profiles"
        ON public.profiles FOR SELECT
        TO authenticated
        USING (
            EXISTS (
                SELECT 1 FROM public.profiles p 
                WHERE p.id = auth.uid() AND p.is_admin = true
            )
        );
    END IF;
END $$;

-- Modifica as políticas de subscriptions para permitir que admins leiam todas
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'subscriptions' AND policyname = 'Admins can view all subscriptions'
    ) THEN
        CREATE POLICY "Admins can view all subscriptions"
        ON public.subscriptions FOR SELECT
        TO authenticated
        USING (
            EXISTS (
                SELECT 1 FROM public.profiles p 
                WHERE p.id = auth.uid() AND p.is_admin = true
            )
        );
    END IF;
END $$;

-- Substitua <SEU_USER_UUID> pelo UUID do usuário admin em auth.users
UPDATE public.profiles SET is_admin = true WHERE id = '<SEU_USER_UUID>';
