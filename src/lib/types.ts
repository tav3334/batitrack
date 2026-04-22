export type StatutChantier = 'en_cours' | 'pause' | 'termine' | 'annule'
export type StatutTache = 'a_faire' | 'en_cours' | 'termine'
export type Plan = 'gratuit' | 'pro' | 'entreprise'
export type Specialite = 'macon' | 'electricien' | 'plombier' | 'peintre' | 'carreleur' | 'menuisier' | 'autre'



export interface Chantier {
  id: string
  user_id: string
  titre: string
  client_nom: string
  client_tel: string | null
  adresse: string | null
  date_debut: string | null
  date_fin_prevue: string | null
  statut: StatutChantier
  avancement: number
  token_client: string
  created_at: string
}

export interface Tache {
  id: string
  chantier_id: string
  titre: string
  statut: StatutTache
  created_at: string
}

export interface Photo {
  id: string
  chantier_id: string
  url: string
  legende: string | null
  created_at: string
}

export interface Ouvrier {
  id: string
  user_id: string
  nom: string
  telephone: string | null
  metier: string | null
  created_at: string
}

export interface UserProfile {
  id: string
  email: string
  nom: string
  telephone: string | null
  plan: Plan
  created_at: string
}

export type StatutPhase = 'a_faire' | 'en_cours' | 'termine'

export interface Phase {
  id: string
  chantier_id: string
  titre: string
  description: string | null
  statut: StatutPhase
  ordre: number
  date_debut: string | null
  date_fin: string | null
  created_at: string
}

export interface ChantierStats {
  total: number
  enCours: number
  termine: number
  avancementMoyen: number
}
