-- Rode este comando no SQL Editor do Supabase para limpar o cache da API (PostgREST)
-- Isso resolve o erro "Could not find the table 'public.profiles' in the schema cache"
NOTIFY pgrst, reload_schema;
