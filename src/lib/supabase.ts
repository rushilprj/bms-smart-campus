import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

if (!supabaseUrl || !supabaseAnonKey || supabaseAnonKey.startsWith('sb_secret_')) {
  throw new Error('Supabase client configuration is missing or invalid.')
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey)

export async function extractEdgeFunctionError(
  data: unknown,
  error: unknown,
  fallback: string
): Promise<string> {
  if (data && typeof data === 'object' && 'error' in data) {
    const msg = (data as { error?: unknown }).error
    if (typeof msg === 'string' && msg.trim()) return msg
  }

  if (error && typeof error === 'object') {
    const ctx = 'context' in error ? (error as { context?: unknown }).context : null
    if (
      ctx &&
      typeof ctx === 'object' &&
      'json' in ctx &&
      typeof (ctx as { json?: unknown }).json === 'function'
    ) {
      try {
        const body = await (ctx as { json: () => Promise<unknown> }).json()
        if (body && typeof body === 'object') {
          const bodyError = 'error' in body ? (body as { error?: unknown }).error : undefined
          if (typeof bodyError === 'string' && bodyError.trim()) return bodyError
          const bodyMsg = 'message' in body ? (body as { message?: unknown }).message : undefined
          if (typeof bodyMsg === 'string' && bodyMsg.trim()) return bodyMsg
        }
      } catch {
        // ignore non-JSON error body
      }
    }

    const errMsg = 'message' in error ? (error as { message?: unknown }).message : undefined
    if (
      typeof errMsg === 'string' &&
      errMsg.trim() &&
      errMsg !== 'Edge Function returned a non-2xx status code'
    ) {
      return errMsg
    }
  }

  return fallback
}
