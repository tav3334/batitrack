'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, HardHat, User, Phone, MapPin, Calendar, CheckCircle2, AlertCircle } from 'lucide-react'
import { chantierSchema } from '@/lib/validations'
import type { ChantierFormData } from '@/lib/validations'

type FieldErrors = Partial<Record<keyof ChantierFormData, string>>

const inputClass = (err?: string) =>
  `w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border rounded-xl text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-colors ${
    err ? 'border-red-400 bg-red-50 dark:bg-red-500/5' : 'border-gray-200 dark:border-white/[0.08]'
  }`

export default function NouveauChantierPage() {
  const [form, setForm] = useState<ChantierFormData>({
    titre: '', client_nom: '', client_tel: '', adresse: '', date_debut: '', date_fin_prevue: '',
  })
  const [errors, setErrors] = useState<FieldErrors>({})
  const [globalError, setGlobalError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  const set = (k: keyof ChantierFormData, v: string) => {
    setForm(p => ({ ...p, [k]: v }))
    setErrors(p => ({ ...p, [k]: undefined }))
  }

  const handleCreate = async () => {
    const result = chantierSchema.safeParse(form)
    if (!result.success) {
      const fe: FieldErrors = {}
      for (const issue of result.error.issues) {
        const f = issue.path[0] as keyof ChantierFormData
        if (!fe[f]) fe[f] = issue.message
      }
      setErrors(fe)
      return
    }

    setLoading(true)
    setGlobalError('')

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    const { data, error } = await supabase.from('chantiers').insert({
      user_id: user.id,
      titre: form.titre,
      client_nom: form.client_nom,
      client_tel: form.client_tel || null,
      adresse: form.adresse || null,
      date_debut: form.date_debut || null,
      date_fin_prevue: form.date_fin_prevue || null,
      statut: 'en_cours',
      avancement: 0,
    }).select().single()

    if (error) { setGlobalError('Erreur lors de la création'); setLoading(false); return }
    router.push(`/chantiers/${data.id}`)
  }

  return (
    <div className="p-5 md:p-7 max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link
          href="/chantiers"
          className="w-9 h-9 flex items-center justify-center rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-white/[0.08] hover:border-orange-300 dark:hover:border-orange-500/30 text-gray-500 dark:text-gray-400 hover:text-orange-500 transition-all"
        >
          <ArrowLeft size={16} />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Nouveau chantier</h1>
          <p className="text-sm text-gray-400 mt-0.5">Remplissez les informations ci-dessous</p>
        </div>
      </div>

      <div className="space-y-4">
        {globalError && (
          <div className="flex items-center gap-2.5 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 text-sm rounded-xl p-4">
            <AlertCircle size={16} className="flex-shrink-0" />
            {globalError}
          </div>
        )}

        {/* Chantier */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-white/[0.06] p-5">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-7 h-7 bg-orange-50 dark:bg-orange-500/10 rounded-lg flex items-center justify-center">
              <HardHat size={14} className="text-orange-500" />
            </div>
            <h2 className="font-semibold text-gray-900 dark:text-white text-sm">Chantier</h2>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Titre *</label>
            <input
              type="text"
              value={form.titre}
              onChange={e => set('titre', e.target.value)}
              placeholder="Ex: Villa Benali — Ain Diab"
              className={inputClass(errors.titre)}
            />
            {errors.titre && <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1"><AlertCircle size={11} />{errors.titre}</p>}
          </div>
        </div>

        {/* Client */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-white/[0.06] p-5">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-7 h-7 bg-blue-50 dark:bg-blue-500/10 rounded-lg flex items-center justify-center">
              <User size={14} className="text-blue-500" />
            </div>
            <h2 className="font-semibold text-gray-900 dark:text-white text-sm">Client</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Nom du client *</label>
              <div className="relative">
                <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input type="text" value={form.client_nom} onChange={e => set('client_nom', e.target.value)}
                  placeholder="Mohammed Benali"
                  className={`${inputClass(errors.client_nom)} pl-10`}
                />
              </div>
              {errors.client_nom && <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1"><AlertCircle size={11} />{errors.client_nom}</p>}
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Téléphone</label>
              <div className="relative">
                <Phone size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input type="tel" value={form.client_tel} onChange={e => set('client_tel', e.target.value)}
                  placeholder="0622334455"
                  className={`${inputClass(errors.client_tel)} pl-10`}
                />
              </div>
              {errors.client_tel && <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1"><AlertCircle size={11} />{errors.client_tel}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">Adresse</label>
              <div className="relative">
                <MapPin size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input type="text" value={form.adresse} onChange={e => set('adresse', e.target.value)}
                  placeholder="Ain Diab, Casablanca"
                  className={`${inputClass(errors.adresse)} pl-10`}
                />
              </div>
              {errors.adresse && <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1"><AlertCircle size={11} />{errors.adresse}</p>}
            </div>
          </div>
        </div>

        {/* Planification */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-white/[0.06] p-5">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-7 h-7 bg-emerald-50 dark:bg-emerald-500/10 rounded-lg flex items-center justify-center">
              <Calendar size={14} className="text-emerald-500" />
            </div>
            <h2 className="font-semibold text-gray-900 dark:text-white text-sm">Planification</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: 'Date de début',  key: 'date_debut' as const },
              { label: 'Fin prévue',     key: 'date_fin_prevue' as const },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-xs font-medium text-gray-600 dark:text-gray-400 mb-1.5">{f.label}</label>
                <input
                  type="date"
                  value={form[f.key]}
                  onChange={e => set(f.key, e.target.value)}
                  className={inputClass(errors[f.key])}
                />
                {errors[f.key] && <p className="text-red-500 text-xs mt-1.5 flex items-center gap-1"><AlertCircle size={11} />{errors[f.key]}</p>}
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-1">
          <button
            onClick={handleCreate}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-all hover:shadow-lg hover:shadow-orange-500/25 hover:-translate-y-0.5 text-sm"
          >
            <CheckCircle2 size={16} />
            {loading ? 'Création...' : 'Créer le chantier'}
          </button>
          <Link
            href="/chantiers"
            className="px-6 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-white/[0.08] text-gray-600 dark:text-gray-400 font-semibold rounded-xl hover:bg-gray-50 dark:hover:bg-white/5 transition-colors text-sm text-center"
          >
            Annuler
          </Link>
        </div>
      </div>
    </div>
  )
}
