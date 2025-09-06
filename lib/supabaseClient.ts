import { createClient } from '@supabase/supabase-js'

// Pega a URL e a chave anon do Supabase das variáveis de ambiente
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Validação para garantir que as variáveis foram carregadas
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("As variáveis de ambiente VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY são necessárias.");
}

// Cria e EXPORTA o cliente Supabase para ser usado em outras partes do aplicativo
export const supabase = createClient(supabaseUrl, supabaseAnonKey)