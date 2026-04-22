import { z } from 'zod'

const telMaroc = z.string()
  .refine(v => !v || /^(0|\+212)[5-7]\d{8}$/.test(v), 'Numéro invalide (ex: 0612345678)')

export const chantierSchema = z.object({
  titre:           z.string().min(2, { message: 'Le titre doit contenir au moins 2 caractères' }).max(100, { message: 'Le titre est trop long' }),
  client_nom:      z.string().min(2, { message: 'Le nom du client doit contenir au moins 2 caractères' }).max(80, { message: 'Nom trop long' }),
  client_tel:      telMaroc.optional().or(z.literal('')),
  adresse:         z.string().max(200, { message: 'Adresse trop longue' }).optional().or(z.literal('')),
  date_debut:      z.string().optional().or(z.literal('')),
  date_fin_prevue: z.string().optional().or(z.literal('')),
}).refine(data => {
  if (data.date_debut && data.date_fin_prevue) {
    return new Date(data.date_fin_prevue) >= new Date(data.date_debut)
  }
  return true
}, { message: 'La date de fin doit être postérieure à la date de début', path: ['date_fin_prevue'] })

export const tacheSchema = z.object({
  titre: z.string().min(1, { message: 'Le titre de la tâche est requis' }).max(200, { message: 'Titre trop long' }),
})

export const ouvrierSchema = z.object({
  nom:       z.string().min(2, { message: 'Le nom doit contenir au moins 2 caractères' }).max(100),
  telephone: telMaroc.optional().or(z.literal('')),
  metier:    z.string().max(80).optional().or(z.literal('')),
})

export const loginSchema = z.object({
  email:    z.string().email({ message: 'Email invalide' }),
  password: z.string().min(6, { message: 'Le mot de passe doit contenir au moins 6 caractères' }),
})

export const registerSchema = z.object({
  nom:       z.string().min(2, { message: 'Le nom doit contenir au moins 2 caractères' }),
  email:     z.string().email({ message: 'Email invalide' }),
  telephone: telMaroc.optional().or(z.literal('')),
  password:  z.string().min(6, { message: 'Le mot de passe doit contenir au moins 6 caractères' }),
})

export type ChantierFormData = z.infer<typeof chantierSchema>
export type TacheFormData    = z.infer<typeof tacheSchema>
export type OuvrierFormData  = z.infer<typeof ouvrierSchema>
export type LoginFormData    = z.infer<typeof loginSchema>
export type RegisterFormData = z.infer<typeof registerSchema>
