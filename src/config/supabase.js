import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Carrega as variáveis de ambiente do arquivo .env
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Faltam credenciais do Supabase no arquivo .env');
}

// Inicializa o cliente do Supabase
export const supabase = createClient(supabaseUrl, supabaseKey);

console.log('✅ Cliente Supabase configurado com sucesso!');
