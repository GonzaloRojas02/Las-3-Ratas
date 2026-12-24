/**
 * src/lib/supabase.ts
 *
 * Módulo opcional y desacoplado para sincronizar juntadas entre amigos
 * mediante Supabase. Se activa solo si se configuran las variables de
 * entorno VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.
 *
 * Hasta que se configure, la app usa localStorage por defecto
 * (ver src/lib/persistence.ts).
 */

import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Group } from '../types'

const env = (import.meta as { env?: Record<string, string | undefined> }).env ?? {}
const supabaseUrl = env.VITE_SUPABASE_URL
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

let client: SupabaseClient | null = null

export const getSupabaseClient = (): SupabaseClient | null => {
  if (!isSupabaseConfigured) return null
  if (!client) {
    client = createClient(supabaseUrl!, supabaseAnonKey!)
  }
  return client
}

// Guarda una juntada en Supabase (tabla "groups")
export const saveGroupToSupabase = async (group: Group): Promise<{ error: unknown }> => {
  const sb = getSupabaseClient()
  if (!sb) return { error: new Error('Supabase no está configurado') }

  const { error } = await sb.from('groups').upsert(group, { onConflict: 'id' })
  return { error }
}

// Carga una juntada desde Supabase por id
export const loadGroupFromSupabase = async (
  groupId: string,
): Promise<{ group: Group | null; error: unknown }> => {
  const sb = getSupabaseClient()
  if (!sb) return { group: null, error: new Error('Supabase no está configurado') }

  const { data, error } = await sb
    .from('groups')
    .select('*')
    .eq('id', groupId)
    .single()

  return { group: (data as Group) ?? null, error }
}

// Sincroniza (descarga) una juntada desde Supabase
export const syncGroupFromSupabase = async (
  groupId: string,
): Promise<{ group: Group | null; error: unknown }> => {
  return loadGroupFromSupabase(groupId)
}

export { supabaseUrl, supabaseAnonKey }
