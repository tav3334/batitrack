'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchOuvriers, addOuvrier, deleteOuvrier, queryKeys } from '@/lib/queries'
import { ouvrierSchema } from '@/lib/validations'
import type { Ouvrier } from '@/lib/types'
import { Users, Plus, Phone, Trash2, X, AlertCircle, Loader2, Wrench, HardHat } from 'lucide-react'

type OuvrierForm = { nom: string; telephone: string; metier: string }
const emptyForm: OuvrierForm = { nom: '', telephone: '', metier: '' }

const inputClass = (err?: string) =>
  `w-full px-4 py-2.5 bg-white/[0.04] border rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500/50 transition-all ${
    err ? 'border-red-500/40' : 'border-white/[0.08]'
  }`

function getInitials(nom: string) {
  const parts = nom.trim().split(' ')
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return nom.slice(0, 2).toUpperCase()
}

export default function OuvriersPage() {
  const queryClient = useQueryClient()
  const [showModal, setShowModal] = useState(false)
  const [form, setForm]           = useState<OuvrierForm>(emptyForm)
  const [errors, setErrors]       = useState<Partial<OuvrierForm>>({})
  const [addError, setAddError]   = useState('')

  const { data: ouvriers = [], isLoading } = useQuery<Ouvrier[]>({
    queryKey: queryKeys.ouvriers,
    queryFn: fetchOuvriers,
  })

  const addMutation = useMutation({
    mutationFn: () => addOuvrier({
      nom: form.nom.trim(),
      telephone: form.telephone || null,
      metier: form.metier || null,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.ouvriers })
      setShowModal(false); setForm(emptyForm); setErrors({}); setAddError('')
    },
    onError: (e: Error) => setAddError(e.message),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteOuvrier(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.ouvriers }),
  })

  const set = (k: keyof OuvrierForm, v: string) => {
    setForm(p => ({ ...p, [k]: v }))
    setErrors(p => ({ ...p, [k]: undefined }))
  }

  const handleSubmit = () => {
    const result = ouvrierSchema.safeParse(form)
    if (!result.success) {
      const fe: Partial<OuvrierForm> = {}
      for (const issue of result.error.issues) {
        const f = issue.path[0] as keyof OuvrierForm
        if (!fe[f]) fe[f] = issue.message
      }
      setErrors(fe); return
    }
    addMutation.mutate()
  }

  const closeModal = () => { setShowModal(false); setForm(emptyForm); setErrors({}); setAddError('') }

  // Regrouper par metier pour les stats
  const metiers = [...new Set(ouvriers.map(o => o.metier).filter(Boolean))] as string[]

  return (
    <div className="p-5 md:p-7 space-y-6 max-w-5xl">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Ouvriers</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {ouvriers.length} ouvrier{ouvriers.length > 1 ? 's' : ''} enregistré{ouvriers.length > 1 ? 's' : ''}
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all hover:shadow-lg hover:shadow-orange-500/25 hover:-translate-y-0.5"
        >
          <Plus size={15} /> Ajouter un ouvrier
        </button>
      </div>

      {/* Stats par métier */}
      {metiers.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {metiers.map(metier => {
            const count = ouvriers.filter(o => o.metier === metier).length
            return (
              <div key={metier} className="bg-gray-900 border border-white/[0.06] rounded-xl p-3.5 flex items-center gap-3">
                <div className="w-8 h-8 bg-orange-500/10 ring-1 ring-orange-500/20 rounded-lg flex items-center justify-center shrink-0">
                  <Wrench size={13} className="text-orange-400" />
                </div>
                <div className="min-w-0">
                  <div className="text-lg font-bold text-white leading-none">{count}</div>
                  <div className="text-[11px] text-gray-500 mt-0.5 truncate">{metier}</div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Liste */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={28} className="animate-spin text-orange-500" />
        </div>
      ) : ouvriers.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-14 h-14 bg-gray-900 border border-white/[0.06] rounded-2xl flex items-center justify-center mb-4">
            <Users size={24} className="text-gray-600" />
          </div>
          <p className="font-semibold text-gray-300 text-sm">Aucun ouvrier</p>
          <p className="text-xs text-gray-500 mt-1">Ajoutez vos premiers ouvriers pour les gérer ici</p>
          <button
            onClick={() => setShowModal(true)}
            className="mt-4 inline-flex items-center gap-1.5 text-orange-400 text-sm font-medium hover:underline"
          >
            <Plus size={13} /> Ajouter un ouvrier
          </button>
        </div>
      ) : (
        <div className="bg-gray-900 border border-white/[0.06] rounded-2xl overflow-hidden">
          <div className="divide-y divide-white/[0.03]">
            {ouvriers.map(o => (
              <div
                key={o.id}
                className="group flex items-center gap-4 px-5 py-3.5 hover:bg-white/[0.02] transition-colors"
              >
                {/* Avatar */}
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500/20 to-orange-400/10 ring-1 ring-orange-500/20 flex items-center justify-center shrink-0">
                  <span className="text-orange-400 font-bold text-sm">{getInitials(o.nom)}</span>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-white text-sm">{o.nom}</span>
                    {o.metier && (
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-400 ring-1 ring-orange-500/20 font-medium">
                        {o.metier}
                      </span>
                    )}
                  </div>
                  {o.telephone && (
                    <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                      <Phone size={10} />{o.telephone}
                    </div>
                  )}
                </div>

                {/* Date */}
                <div className="text-xs text-gray-600 shrink-0 hidden sm:block">
                  {new Date(o.created_at).toLocaleDateString('fr-MA')}
                </div>

                {/* Supprimer */}
                <button
                  onClick={() => deleteMutation.mutate(o.id)}
                  disabled={deleteMutation.isPending}
                  title="Supprimer"
                  className="opacity-0 group-hover:opacity-100 w-8 h-8 flex items-center justify-center rounded-lg text-gray-600 hover:text-red-400 hover:bg-red-500/10 transition-all"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md border border-white/[0.08]">

            {/* Header modal */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.04]">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 bg-orange-500/10 rounded-lg flex items-center justify-center">
                  <HardHat size={13} className="text-orange-400" />
                </div>
                <h2 className="font-semibold text-white text-sm">Nouvel ouvrier</h2>
              </div>
              <button
                onClick={closeModal}
                className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-500 hover:text-white hover:bg-white/5 transition-colors"
              >
                <X size={15} />
              </button>
            </div>

            {/* Body modal */}
            <div className="p-6 space-y-4">
              {addError && (
                <div className="flex items-start gap-2.5 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl px-3.5 py-3">
                  <AlertCircle size={13} className="shrink-0 mt-0.5" />
                  <span>{addError}</span>
                </div>
              )}

              {/* Nom */}
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">
                  Nom complet <span className="text-orange-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.nom}
                  onChange={e => set('nom', e.target.value)}
                  placeholder="ex: Youssef Alami"
                  className={inputClass(errors.nom)}
                />
                {errors.nom && (
                  <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
                    <AlertCircle size={10} />{errors.nom}
                  </p>
                )}
              </div>

              {/* Métier */}
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">Métier</label>
                <input
                  type="text"
                  value={form.metier}
                  onChange={e => set('metier', e.target.value)}
                  placeholder="ex: Maçon, Électricien, Plombier…"
                  className={inputClass(errors.metier)}
                />
                {errors.metier && (
                  <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
                    <AlertCircle size={10} />{errors.metier}
                  </p>
                )}
              </div>

              {/* Téléphone */}
              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">Téléphone</label>
                <input
                  type="tel"
                  value={form.telephone}
                  onChange={e => set('telephone', e.target.value)}
                  placeholder="0622334455"
                  className={inputClass(errors.telephone)}
                />
                {errors.telephone && (
                  <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
                    <AlertCircle size={10} />{errors.telephone}
                  </p>
                )}
              </div>
            </div>

            {/* Footer modal */}
            <div className="flex gap-3 px-6 pb-6">
              <button
                onClick={handleSubmit}
                disabled={addMutation.isPending}
                className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition-colors text-sm flex items-center justify-center gap-2"
              >
                {addMutation.isPending
                  ? <><Loader2 size={14} className="animate-spin" /> Ajout…</>
                  : 'Ajouter'
                }
              </button>
              <button
                onClick={closeModal}
                className="px-5 py-2.5 bg-white/5 text-gray-400 rounded-xl hover:bg-white/10 transition-colors text-sm"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
