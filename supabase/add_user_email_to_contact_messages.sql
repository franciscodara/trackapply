-- Adiciona coluna user_email na tabela contact_messages
ALTER TABLE public.contact_messages
ADD COLUMN IF NOT EXISTS user_email TEXT;
