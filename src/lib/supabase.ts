import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

if (!supabaseUrl || !supabaseAnonKey || supabaseAnonKey.startsWith('sb_secret_')) {
  throw new Error('Supabase client configuration is missing or invalid.')
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey)
