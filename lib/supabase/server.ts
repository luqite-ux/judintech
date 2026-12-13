import 'server-only'
import { createClient } from '@supabase/supabase-js'

function envUrl() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  if (!url) throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL')
  return url
}

export function getPublicSupabase() {
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  if (!key) throw new Error('Missing NEXT_PUBLIC_SUPABASE_ANON_KEY')
  return createClient(envUrl(), key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

export function getAdminSupabase() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  if (!key) throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY')
  return createClient(envUrl(), key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
