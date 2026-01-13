import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { projectId, publicAnonKey } from './info'

console.log('Initializing Supabase client...')
console.log('Project ID:', projectId)
console.log('Supabase URL:', `https://${projectId}.supabase.co`)

// Create a singleton Supabase client for auth and other client-side operations
export const supabase = createSupabaseClient(
  `https://${projectId}.supabase.co`,
  publicAnonKey
)

console.log('Supabase client initialized successfully')