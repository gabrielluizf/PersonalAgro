-- ============================================================
-- SEGURANÇA SUPABASE — RLS (Row Level Security)
-- ============================================================
-- A falha nº 1 em projetos Supabase é tabela sem RLS: qualquer
-- pessoa com a chave pública (anon/publishable) lê e escreve tudo.
--
-- O bot usa a SERVICE_ROLE (bypassa RLS), então habilitar RLS
-- SEM criar policies é seguro para o bot e trava o acesso público.
--
-- COMO USAR: Supabase Dashboard → SQL Editor → colar e rodar.
-- ============================================================

-- 1) Habilita RLS na tabela de perfis (bloqueia acesso público)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 2) Confere o status (deve retornar rowsecurity = true)
SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public';

-- 3) (Opcional, diagnóstico) Testa o que um anônimo veria:
--    com RLS ativo e sem policies, deve retornar 0 linhas.
-- SELECT * FROM public.profiles; -- rode como anon no dashboard para conferir
