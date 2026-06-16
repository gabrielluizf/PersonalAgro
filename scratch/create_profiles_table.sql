-- Rode este script INTEIRO no SQL Editor do Supabase (canto esquerdo do painel)
-- Ele vai criar a tabela de perfis (memória de longo prazo) com as colunas corretas.

CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    whatsapp_number TEXT UNIQUE NOT NULL,
    plan_type TEXT DEFAULT 'low_ticket',
    selected_crop TEXT DEFAULT 'indefinido',
    crop_variety TEXT DEFAULT 'indefinido',
    messages_used INTEGER DEFAULT 0,
    message_limit INTEGER DEFAULT 20,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Habilitar RLS (Row Level Security) para o banco de dados
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Regra super permissiva (Apenas para o Nodejs autenticado com a Service Role)
-- IMPORTANTE: No ambiente de produção, certifique-se que o Supabase do código está usando a SERVICE_ROLE ou ANON KEY
CREATE POLICY "Permitir leitura/escrita total" ON public.profiles FOR ALL USING (true);

-- Avisa a API para limpar o cache de schema (Isso já estava no outro script, mas coloquei aqui também)
NOTIFY pgrst, 'reload schema';
