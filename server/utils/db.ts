import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let _adminClient: SupabaseClient | null = null

/**
 * Returns the server-only Supabase client authenticated with the service role key.
 * All database and storage operations should go through server repositories/utils.
 */
export function getDb(): SupabaseClient {
  if (_adminClient) return _adminClient

  const config = useRuntimeConfig()
  const url = config.supabaseUrl || config.public.supabaseUrl
  const key = config.supabaseServiceRoleKey

  if (!url || !key) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Server database configuration is missing (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY).'
    })
  }

  _adminClient = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false
    }
  })

  return _adminClient
}
