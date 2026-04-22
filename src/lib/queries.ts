import { createClient } from '@/lib/supabase/client'
import type { Chantier, Tache, Photo, Ouvrier, Phase, StatutPhase } from '@/lib/types'

const supabase = createClient()

// --- Chantiers ---

export async function fetchChantiers(): Promise<Chantier[]> {
  const { data, error } = await supabase
    .from('chantiers')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function fetchChantier(id: string): Promise<Chantier> {
  const { data, error } = await supabase
    .from('chantiers')
    .select('*')
    .eq('id', id)
    .single()
  if (error) throw new Error(error.message)
  return data
}

export async function fetchChantierByToken(token: string): Promise<Chantier> {
  const { data, error } = await supabase
    .from('chantiers')
    .select('*')
    .eq('token_client', token)
    .single()
  if (error) throw new Error(error.message)
  return data
}

export async function updateAvancement(id: string, avancement: number): Promise<void> {
  const { error } = await supabase
    .from('chantiers')
    .update({ avancement })
    .eq('id', id)
  if (error) throw new Error(error.message)
}

export async function updateStatutChantier(id: string, statut: Chantier['statut']): Promise<void> {
  const { error } = await supabase
    .from('chantiers')
    .update({ statut })
    .eq('id', id)
  if (error) throw new Error(error.message)
}

// --- Tâches ---

export async function fetchTaches(chantierId: string): Promise<Tache[]> {
  const { data, error } = await supabase
    .from('taches')
    .select('*')
    .eq('chantier_id', chantierId)
    .order('created_at')
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function addTache(chantierId: string, titre: string): Promise<Tache> {
  const { data, error } = await supabase
    .from('taches')
    .insert({ chantier_id: chantierId, titre, statut: 'a_faire' })
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data
}

export async function updateStatutTache(id: string, statut: Tache['statut']): Promise<void> {
  const { error } = await supabase
    .from('taches')
    .update({ statut })
    .eq('id', id)
  if (error) throw new Error(error.message)
}

export async function deleteTache(id: string): Promise<void> {
  const { error } = await supabase.from('taches').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

// --- Photos ---

export async function fetchPhotos(chantierId: string): Promise<Photo[]> {
  const { data, error } = await supabase
    .from('photos')
    .select('*')
    .eq('chantier_id', chantierId)
    .order('created_at', { ascending: false })
    .limit(12)
  if (error) throw new Error(error.message)
  return data ?? []
}

// --- Ouvriers ---

export async function fetchOuvriers(): Promise<Ouvrier[]> {
  const { data, error } = await supabase
    .from('ouvriers')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function addOuvrier(payload: { nom: string; telephone?: string | null; metier?: string | null }): Promise<Ouvrier> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Non authentifié')
  const { data, error } = await supabase
    .from('ouvriers')
    .insert({
      nom: payload.nom,
      telephone: payload.telephone ?? null,
      metier: payload.metier ?? null,
      user_id: user.id,
    })
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data
}

export async function deleteOuvrier(id: string): Promise<void> {
  const { error } = await supabase.from('ouvriers').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

// --- Phases ---

export async function fetchPhases(chantierId: string): Promise<Phase[]> {
  const { data, error } = await supabase
    .from('phases')
    .select('*')
    .eq('chantier_id', chantierId)
    .order('ordre')
  if (error) throw new Error(error.message)
  return data ?? []
}

export async function addPhase(
  chantierId: string,
  payload: { titre: string; description?: string; date_debut?: string; date_fin?: string }
): Promise<Phase> {
  const { data: existing } = await supabase
    .from('phases')
    .select('ordre')
    .eq('chantier_id', chantierId)
    .order('ordre', { ascending: false })
    .limit(1)
  const nextOrdre = existing && existing.length > 0 ? existing[0].ordre + 1 : 1
  const { data, error } = await supabase
    .from('phases')
    .insert({
      chantier_id: chantierId,
      titre: payload.titre,
      description: payload.description || null,
      statut: 'a_faire',
      ordre: nextOrdre,
      date_debut: payload.date_debut || null,
      date_fin: payload.date_fin || null,
    })
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data
}

export async function updateStatutPhase(id: string, statut: StatutPhase): Promise<void> {
  const { error } = await supabase.from('phases').update({ statut }).eq('id', id)
  if (error) throw new Error(error.message)
}

export async function deletePhase(id: string): Promise<void> {
  const { error } = await supabase.from('phases').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

// --- Query keys ---

export const queryKeys = {
  chantiers: ['chantiers'] as const,
  chantier: (id: string) => ['chantiers', id] as const,
  chantierByToken: (token: string) => ['chantiers', 'token', token] as const,
  taches: (chantierId: string) => ['taches', chantierId] as const,
  phases: (chantierId: string) => ['phases', chantierId] as const,
  photos: (chantierId: string) => ['photos', chantierId] as const,
  ouvriers: ['ouvriers'] as const,
}
