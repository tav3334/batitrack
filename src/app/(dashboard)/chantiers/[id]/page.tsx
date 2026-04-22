'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  fetchChantier, fetchTaches, addTache, updateStatutTache, deleteTache,
  updateAvancement, updateStatutChantier,
  fetchPhases, addPhase, updateStatutPhase, deletePhase,
  queryKeys,
} from '@/lib/queries'
import { tacheSchema } from '@/lib/validations'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft, Plus, CheckCircle2, Clock, Circle, Share2, Trash2,
  User, Phone, MapPin, Calendar, Flame, Layers, ChevronRight,
  AlertCircle, Loader2, MoreVertical, X,
} from 'lucide-react'
import type { Chantier, Tache, StatutChantier, Phase, StatutPhase } from '@/lib/types'

// ── Configs ────────────────────────────────────────────────────────────────────

const tacheConfig = {
  a_faire:  { icon: Circle,       color: 'text-gray-500',    label: 'À faire' },
  en_cours: { icon: Clock,        color: 'text-orange-400',  label: 'En cours' },
  termine:  { icon: CheckCircle2, color: 'text-emerald-400', label: 'Terminé' },
}

const phaseConfig: Record<StatutPhase, { label: string; dot: string; ring: string; next: StatutPhase }> = {
  a_faire:  { label: 'À faire',  dot: 'bg-gray-500',    ring: 'ring-gray-500/20',   next: 'en_cours' },
  en_cours: { label: 'En cours', dot: 'bg-orange-500',  ring: 'ring-orange-500/20', next: 'termine'  },
  termine:  { label: 'Terminé', dot: 'bg-emerald-500', ring: 'ring-emerald-500/20', next: 'a_faire'  },
}

const statutBadge: Record<StatutChantier, string> = {
  en_cours: 'bg-blue-500/10 text-blue-400 ring-1 ring-blue-500/20',
  pause:    'bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/20',
  termine:  'bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20',
  annule:   'bg-red-500/10 text-red-400 ring-1 ring-red-500/20',
}

const statutOptions: { value: StatutChantier; label: string }[] = [
  { value: 'en_cours', label: 'En cours' },
  { value: 'pause',    label: 'En pause' },
  { value: 'termine',  label: 'Terminé'  },
  { value: 'annule',   label: 'Annulé'   },
]

// ── Page ───────────────────────────────────────────────────────────────────────

export default function ChantierDetailPage() {
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()

  const [newTache, setNewTache]       = useState('')
  const [tacheError, setTacheError]   = useState('')
  const [avancement, setAvancement]   = useState<number | null>(null)
  const [copied, setCopied]           = useState(false)
  const [showStatutMenu, setShowStatutMenu] = useState(false)

  // Phase modal
  const [showPhaseModal, setShowPhaseModal] = useState(false)
  const [phaseForm, setPhaseForm] = useState({ titre: '', description: '', date_debut: '', date_fin: '' })
  const [phaseError, setPhaseError] = useState('')

  // ── Queries ──────────────────────────────────────────────────────────────────

  const { data: chantier, isLoading: loadingChantier } = useQuery<Chantier>({
    queryKey: queryKeys.chantier(id),
    queryFn: () => fetchChantier(id),
  })

  const { data: taches = [], isLoading: loadingTaches } = useQuery<Tache[]>({
    queryKey: queryKeys.taches(id),
    queryFn: () => fetchTaches(id),
  })

  const { data: phases = [], isLoading: loadingPhases } = useQuery<Phase[]>({
    queryKey: queryKeys.phases(id),
    queryFn: () => fetchPhases(id),
  })

  // ── Mutations ────────────────────────────────────────────────────────────────

  const addTacheMutation = useMutation({
    mutationFn: (titre: string) => addTache(id, titre),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.taches(id) })
      setNewTache(''); setTacheError('')
    },
  })

  const cycleTacheMutation = useMutation({
    mutationFn: (t: Tache) => {
      const next = { a_faire: 'en_cours', en_cours: 'termine', termine: 'a_faire' } as const
      return updateStatutTache(t.id, next[t.statut])
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.taches(id) }),
  })

  const deleteTacheMutation = useMutation({
    mutationFn: (tacheId: string) => deleteTache(tacheId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.taches(id) }),
  })

  const avancementMutation = useMutation({
    mutationFn: (val: number) => updateAvancement(id, val),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.chantier(id) }),
  })

  const statutMutation = useMutation({
    mutationFn: (s: StatutChantier) => updateStatutChantier(id, s),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.chantier(id) })
      queryClient.invalidateQueries({ queryKey: queryKeys.chantiers })
      setShowStatutMenu(false)
    },
  })

  const addPhaseMutation = useMutation({
    mutationFn: () => addPhase(id, {
      titre: phaseForm.titre.trim(),
      description: phaseForm.description.trim() || undefined,
      date_debut: phaseForm.date_debut || undefined,
      date_fin: phaseForm.date_fin || undefined,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.phases(id) })
      setShowPhaseModal(false)
      setPhaseForm({ titre: '', description: '', date_debut: '', date_fin: '' })
      setPhaseError('')
    },
    onError: (e: Error) => setPhaseError(e.message),
  })

  const cyclePhaseMutation = useMutation({
    mutationFn: (p: Phase) => updateStatutPhase(p.id, phaseConfig[p.statut].next),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.phases(id) }),
  })

  const deletePhaseMutation = useMutation({
    mutationFn: (phaseId: string) => deletePhase(phaseId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.phases(id) }),
  })

  // ── Handlers ─────────────────────────────────────────────────────────────────

  const handleAddTache = () => {
    const result = tacheSchema.safeParse({ titre: newTache })
    if (!result.success) { setTacheError(result.error.issues[0].message); return }
    addTacheMutation.mutate(newTache.trim())
  }

  const handleAddPhase = () => {
    if (!phaseForm.titre.trim()) { setPhaseError('Le titre est requis'); return }
    addPhaseMutation.mutate()
  }

  const copyLink = () => {
    navigator.clipboard.writeText(`${window.location.origin}/client/${chantier?.token_client}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // ── Loading ───────────────────────────────────────────────────────────────────

  if (loadingChantier || loadingTaches || loadingPhases) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 size={28} className="animate-spin text-orange-500" />
      </div>
    )
  }

  if (!chantier) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="font-semibold text-gray-400">Chantier introuvable</p>
        <Link href="/chantiers" className="mt-3 text-sm text-orange-500 hover:underline">Retour à la liste</Link>
      </div>
    )
  }

  const currentAv    = avancement ?? chantier.avancement
  const terminees    = taches.filter(t => t.statut === 'termine').length
  const tacheProgress = taches.length > 0 ? Math.round((terminees / taches.length) * 100) : 0
  const phasesTerminees = phases.filter(p => p.statut === 'termine').length

  return (
    <div className="p-5 md:p-7 max-w-6xl space-y-6">

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Link
            href="/chantiers"
            className="mt-0.5 w-9 h-9 flex items-center justify-center rounded-xl bg-gray-900 border border-white/[0.08] hover:border-orange-500/30 text-gray-400 hover:text-orange-400 transition-all flex-shrink-0"
          >
            <ArrowLeft size={16} />
          </Link>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl font-bold text-white">{chantier.titre}</h1>

              {/* Statut badge + menu */}
              <div className="relative">
                <button
                  onClick={() => setShowStatutMenu(p => !p)}
                  className={`flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full font-medium transition-all ${statutBadge[chantier.statut]}`}
                >
                  {statutOptions.find(s => s.value === chantier.statut)?.label}
                  <ChevronRight size={10} className={`transition-transform ${showStatutMenu ? 'rotate-90' : ''}`} />
                </button>
                {showStatutMenu && (
                  <div className="absolute left-0 top-8 bg-gray-900 border border-white/[0.08] rounded-xl shadow-xl z-20 py-1 min-w-[130px]">
                    {statutOptions.map(opt => (
                      <button
                        key={opt.value}
                        onClick={() => statutMutation.mutate(opt.value)}
                        disabled={statutMutation.isPending || opt.value === chantier.statut}
                        className={`w-full text-left px-4 py-2 text-xs transition-colors ${
                          opt.value === chantier.statut
                            ? 'text-orange-400 bg-orange-500/10'
                            : 'text-gray-300 hover:bg-white/[0.04] hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 mt-1.5 flex-wrap">
              <span className="flex items-center gap-1.5 text-xs text-gray-500"><User size={11} />{chantier.client_nom}</span>
              {chantier.client_tel && <span className="flex items-center gap-1.5 text-xs text-gray-500"><Phone size={11} />{chantier.client_tel}</span>}
              {chantier.adresse    && <span className="flex items-center gap-1.5 text-xs text-gray-500"><MapPin size={11} />{chantier.adresse}</span>}
            </div>
          </div>
        </div>

        <button
          onClick={copyLink}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-all flex-shrink-0 ${
            copied
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
              : 'bg-gray-900 border-white/[0.08] text-gray-400 hover:border-orange-500/30 hover:text-orange-400'
          }`}
        >
          <Share2 size={14} />
          {copied ? 'Copié !' : 'Lien client'}
        </button>
      </div>

      {/* ── Overlay fermer menu statut ── */}
      {showStatutMenu && (
        <div className="fixed inset-0 z-10" onClick={() => setShowStatutMenu(false)} />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* ── Colonne gauche (phases + tâches) ── */}
        <div className="lg:col-span-2 space-y-5">

          {/* Phases */}
          <div className="bg-gray-900 rounded-2xl border border-white/[0.06] overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.04]">
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 bg-violet-500/10 rounded-lg flex items-center justify-center">
                  <Layers size={13} className="text-violet-400" />
                </div>
                <h2 className="font-semibold text-white text-sm">Phases</h2>
                {phases.length > 0 && (
                  <span className="text-xs text-gray-500">{phasesTerminees}/{phases.length}</span>
                )}
              </div>
              <button
                onClick={() => setShowPhaseModal(true)}
                className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-orange-400 transition-colors px-2.5 py-1.5 rounded-lg hover:bg-orange-500/10"
              >
                <Plus size={13} /> Ajouter
              </button>
            </div>

            {phases.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center px-5">
                <Layers size={28} className="text-gray-700 mb-2" />
                <p className="text-sm text-gray-500">Aucune phase définie</p>
                <p className="text-xs text-gray-600 mt-0.5">Les phases structurent l'avancement de votre chantier</p>
                <button
                  onClick={() => setShowPhaseModal(true)}
                  className="mt-3 inline-flex items-center gap-1 text-orange-400 text-xs font-medium hover:underline"
                >
                  <Plus size={12} /> Ajouter une phase
                </button>
              </div>
            ) : (
              <div className="divide-y divide-white/[0.03]">
                {phases.map((phase, idx) => {
                  const cfg = phaseConfig[phase.statut]
                  return (
                    <div key={phase.id} className="group flex items-start gap-3 px-5 py-3.5 hover:bg-white/[0.02] transition-colors">
                      {/* Numéro + ligne verticale */}
                      <div className="flex flex-col items-center gap-1 mt-0.5 flex-shrink-0">
                        <span className="text-[10px] text-gray-600 font-mono">{String(idx + 1).padStart(2, '0')}</span>
                        {idx < phases.length - 1 && <div className="w-px h-4 bg-white/[0.05]" />}
                      </div>

                      {/* Statut bouton */}
                      <button
                        onClick={() => cyclePhaseMutation.mutate(phase)}
                        disabled={cyclePhaseMutation.isPending}
                        title={`Passer à : ${phaseConfig[cfg.next].label}`}
                        className={`mt-0.5 w-3 h-3 rounded-full flex-shrink-0 ring-2 ${cfg.ring} ${cfg.dot} hover:scale-125 transition-transform`}
                      />

                      {/* Contenu */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`font-medium text-sm ${phase.statut === 'termine' ? 'line-through text-gray-500' : 'text-white'}`}>
                            {phase.titre}
                          </span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full ring-1 ${cfg.ring} text-gray-400 bg-white/[0.04]`}>
                            {cfg.label}
                          </span>
                        </div>
                        {phase.description && (
                          <p className="text-xs text-gray-500 mt-0.5 truncate">{phase.description}</p>
                        )}
                        {(phase.date_debut || phase.date_fin) && (
                          <div className="flex items-center gap-3 mt-1">
                            {phase.date_debut && (
                              <span className="flex items-center gap-1 text-[10px] text-gray-600">
                                <Calendar size={9} />{new Date(phase.date_debut).toLocaleDateString('fr-MA')}
                              </span>
                            )}
                            {phase.date_debut && phase.date_fin && <span className="text-gray-700 text-[10px]">→</span>}
                            {phase.date_fin && (
                              <span className="flex items-center gap-1 text-[10px] text-gray-600">
                                <Calendar size={9} />{new Date(phase.date_fin).toLocaleDateString('fr-MA')}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Supprimer */}
                      <button
                        onClick={() => deletePhaseMutation.mutate(phase.id)}
                        disabled={deletePhaseMutation.isPending}
                        className="opacity-0 group-hover:opacity-100 text-gray-700 hover:text-red-400 transition-all p-1 rounded-lg hover:bg-red-500/10"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Tâches */}
          <div className="bg-gray-900 rounded-2xl border border-white/[0.06] overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.04]">
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 bg-orange-500/10 rounded-lg flex items-center justify-center">
                  <CheckCircle2 size={13} className="text-orange-500" />
                </div>
                <h2 className="font-semibold text-white text-sm">Tâches</h2>
              </div>
              {taches.length > 0 && (
                <div className="flex items-center gap-1.5">
                  <div className="w-16 h-1 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-orange-500 rounded-full transition-all" style={{ width: `${tacheProgress}%` }} />
                  </div>
                  <span className="text-xs text-gray-500">{terminees}/{taches.length}</span>
                </div>
              )}
            </div>

            <div className="divide-y divide-white/[0.03]">
              {taches.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center px-5">
                  <Circle size={28} className="text-gray-700 mb-2" />
                  <p className="text-sm text-gray-500">Aucune tâche pour l'instant</p>
                </div>
              ) : taches.map(tache => {
                const { icon: Icon, color } = tacheConfig[tache.statut]
                return (
                  <div key={tache.id} className="group flex items-center gap-3 px-5 py-3 hover:bg-white/[0.02] transition-colors">
                    <button
                      onClick={() => cycleTacheMutation.mutate(tache)}
                      disabled={cycleTacheMutation.isPending}
                      className="flex-shrink-0 hover:scale-110 transition-transform"
                      title={tacheConfig[tache.statut].label}
                    >
                      <Icon size={18} className={color} />
                    </button>
                    <span className={`flex-1 text-sm ${tache.statut === 'termine' ? 'line-through text-gray-600' : 'text-gray-200'}`}>
                      {tache.titre}
                    </span>
                    <button
                      onClick={() => deleteTacheMutation.mutate(tache.id)}
                      disabled={deleteTacheMutation.isPending}
                      className="opacity-0 group-hover:opacity-100 text-gray-700 hover:text-red-400 transition-all p-1 rounded-lg hover:bg-red-500/10"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                )
              })}
            </div>

            {/* Input nouvelle tâche */}
            <div className="px-5 py-3 border-t border-white/[0.04] space-y-1">
              <div className="flex items-center gap-2">
                <input
                  value={newTache}
                  onChange={e => { setNewTache(e.target.value); setTacheError('') }}
                  onKeyDown={e => e.key === 'Enter' && handleAddTache()}
                  placeholder="Ajouter une tâche… (Entrée)"
                  className="flex-1 text-sm bg-transparent text-gray-200 placeholder-gray-700 focus:outline-none"
                />
                <button
                  onClick={handleAddTache}
                  disabled={addTacheMutation.isPending}
                  className="w-7 h-7 bg-orange-500 hover:bg-orange-600 rounded-lg flex items-center justify-center transition-colors disabled:opacity-50 flex-shrink-0"
                >
                  {addTacheMutation.isPending ? <Loader2 size={12} className="animate-spin text-white" /> : <Plus size={14} className="text-white" />}
                </button>
              </div>
              {tacheError && <p className="text-xs text-red-400 flex items-center gap-1"><AlertCircle size={11} />{tacheError}</p>}
            </div>
          </div>
        </div>

        {/* ── Sidebar droite ── */}
        <div className="space-y-4">

          {/* Avancement */}
          <div className="bg-gray-900 rounded-2xl border border-white/[0.06] p-5">
            <div className="flex items-center gap-2 mb-4">
              <Flame size={14} className="text-orange-500" />
              <h3 className="font-semibold text-white text-sm">Avancement</h3>
            </div>
            <div className="flex items-end justify-between mb-3">
              <span className="text-4xl font-black text-orange-500 leading-none tabular-nums">{currentAv}%</span>
              <span className="text-xs text-gray-500 mb-1">objectif 100%</span>
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden mb-3">
              <div
                className="h-full bg-gradient-to-r from-orange-400 to-orange-500 rounded-full transition-all duration-300"
                style={{ width: `${currentAv}%` }}
              />
            </div>
            <input
              type="range"
              min={0} max={100}
              value={currentAv}
              onChange={e => setAvancement(Number(e.target.value))}
              onMouseUp={() => avancementMutation.mutate(currentAv)}
              onTouchEnd={() => avancementMutation.mutate(currentAv)}
              className="w-full accent-orange-500 cursor-pointer"
            />
            {avancementMutation.isPending && (
              <p className="text-[10px] text-gray-500 mt-1.5 flex items-center gap-1">
                <Loader2 size={9} className="animate-spin" /> Sauvegarde…
              </p>
            )}
          </div>

          {/* Informations */}
          <div className="bg-gray-900 rounded-2xl border border-white/[0.06] p-5 space-y-3.5">
            <h3 className="font-semibold text-white text-sm">Informations</h3>
            {[
              { label: 'Début',     value: chantier.date_debut,      show: !!chantier.date_debut },
              { label: 'Fin prévue', value: chantier.date_fin_prevue, show: !!chantier.date_fin_prevue },
              { label: 'Créé le',   value: chantier.created_at,      show: true },
            ].filter(r => r.show).map(row => (
              <div key={row.label} className="flex items-center gap-2.5">
                <Calendar size={13} className="text-gray-600 flex-shrink-0" />
                <div>
                  <div className="text-[10px] text-gray-500 uppercase tracking-wide">{row.label}</div>
                  <div className="text-sm text-gray-200 font-medium">
                    {new Date(row.value!).toLocaleDateString('fr-MA')}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Résumé phases */}
          {phases.length > 0 && (
            <div className="bg-gray-900 rounded-2xl border border-white/[0.06] p-5">
              <h3 className="font-semibold text-white text-sm mb-3 flex items-center gap-2">
                <Layers size={13} className="text-violet-400" /> Phases
              </h3>
              <div className="space-y-2">
                {(['a_faire', 'en_cours', 'termine'] as StatutPhase[]).map(s => {
                  const count = phases.filter(p => p.statut === s).length
                  const cfg   = phaseConfig[s]
                  return (
                    <div key={s} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${cfg.dot}`} />
                        <span className="text-gray-400">{cfg.label}</span>
                      </div>
                      <span className="font-semibold text-white">{count}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Modal Nouvelle Phase ── */}
      {showPhaseModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md border border-white/[0.08]">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.04]">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 bg-violet-500/10 rounded-lg flex items-center justify-center">
                  <Layers size={13} className="text-violet-400" />
                </div>
                <h2 className="font-semibold text-white text-sm">Nouvelle phase</h2>
              </div>
              <button
                onClick={() => { setShowPhaseModal(false); setPhaseError('') }}
                className="w-7 h-7 flex items-center justify-center rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
              >
                <X size={15} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {phaseError && (
                <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl px-3.5 py-2.5">
                  <AlertCircle size={12} className="shrink-0" /> {phaseError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">
                  Titre <span className="text-orange-500">*</span>
                </label>
                <input
                  type="text"
                  value={phaseForm.titre}
                  onChange={e => setPhaseForm(p => ({ ...p, titre: e.target.value }))}
                  placeholder="ex: Gros œuvre, Finitions…"
                  className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500/50 transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">Description</label>
                <textarea
                  value={phaseForm.description}
                  onChange={e => setPhaseForm(p => ({ ...p, description: e.target.value }))}
                  placeholder="Détails optionnels…"
                  rows={2}
                  className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500/50 transition-all resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Date début', key: 'date_debut' as const },
                  { label: 'Date fin',   key: 'date_fin'   as const },
                ].map(f => (
                  <div key={f.key}>
                    <label className="block text-xs font-medium text-gray-400 mb-1.5 uppercase tracking-wide">{f.label}</label>
                    <input
                      type="date"
                      value={phaseForm[f.key]}
                      onChange={e => setPhaseForm(p => ({ ...p, [f.key]: e.target.value }))}
                      className="w-full px-3 py-2.5 bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500/50 transition-all"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3 px-6 pb-6">
              <button
                onClick={handleAddPhase}
                disabled={addPhaseMutation.isPending}
                className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 text-white font-semibold py-2.5 rounded-xl transition-colors text-sm flex items-center justify-center gap-2"
              >
                {addPhaseMutation.isPending ? <><Loader2 size={14} className="animate-spin" /> Ajout…</> : 'Ajouter la phase'}
              </button>
              <button
                onClick={() => { setShowPhaseModal(false); setPhaseError('') }}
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
