/**
 * Supabase Client for Browser/Client Components
 *
 * This client is used in Client Components and browser-side code.
 * It uses the public anon key which is safe to expose to the browser.
 *
 * Usage:
 * import { supabase } from '@/lib/supabase/client'
 *
 * const { data, error } = await supabase.from('table').select()
 */

import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/supabase'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase environment variables. Please check your .env.local file.\n' +
    'Required: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY'
  )
}

/**
 * Supabase client for browser/client components
 * This client persists auth state in localStorage
 */
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storage: typeof window !== 'undefined' ? window.localStorage : undefined,
  },
})

/**
 * Helper function to handle Supabase errors consistently
 */
export function handleSupabaseError(error: any): never {
  console.error('Supabase error:', error)
  throw new Error(error.message || 'An unexpected error occurred')
}

/**
 * Type-safe wrapper for Supabase queries
 */
export async function querySupabase<T>(
  queryFn: () => Promise<{ data: T | null; error: any }>
): Promise<T> {
  const { data, error } = await queryFn()

  if (error) {
    handleSupabaseError(error)
  }

  if (!data) {
    throw new Error('No data returned from query')
  }

  return data
}
