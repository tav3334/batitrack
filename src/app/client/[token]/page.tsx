'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useParams } from 'next/navigation'
import {
  CheckCircle2, Clock, Circle, MapPin, User, Phone,
  Calendar, Building2, Layers, Loader2,
} from 'lucide-react'
import type { Chantier, Tache, Photo, Phase } from '@/lib/types'

const statutConfig = {
  en_cours: { label: 'En cours',  cls: 'bg-blue-500/10 text-blue-400 ring-1 ring-blue-500/20'   },
  pause:    { label: 'En pause',  cls: 'bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/20' },
  termine:  { label: 'Terminé',  cls: 'bg-green-500/10 text-green-400 ring-1 ring-green-500/20' },
  annule:   { label: 'Annulé',   cls: 'bg-red-500/10 text-red-400 ring-1 ring-red-500/20'       },
}

const tacheIcon = {
  a_faire:  { icon: Circle,       color: 'text-gray-500' },
  en_cours: { icon: Clock,        color: 'text-orange-400' },
  termine:  { icon: CheckCircle2, color: 'text-emerald-400' },
}

const phaseStatut = {
  a_faire:  { label: 'À faire',  dot: 'bg-gray-500'    },
  en_cours: { label: 'En cours', dot: 'bg-orange-500'  },
  termine:  { label: 'Terminé', dot: 'bg-emerald-500' },
}

export default function ClientPage() {
  const { token } = useParams()
  const supabase = createClient()

  const [chantier, setChantier] = useState<Chantier | null>(null)
  const [taches, setTaches]     = useState<Tache[]>([])
  const [phases, setPhases]     = useState<Phase[]>([])
  const [photos, setPhotos]     = useState<Photo[]>([])
  const [loading, setLoading]   = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    const load = async () => {
      const { data: c } = await supabase
        .from('chantiers').select('*').eq('token_client', token).single()

      if (!c) { setNotFound(true); setLoading(false); return }
      setChantier(c)

      const [{ data: t }, { data: ph }, { data: p }] = await Promise.all([
        supabase.from('taches').select('*').eq('chantier_id', c.id).order('created_at'),
        supabase.from('phases').select('*').eq('chantier_id', c.id).order('ordre'),
        supabase.from('photos').select('*').eq('chantier_id', c.id).order('created_at', { ascending: false }).limit(12),
      ])

      setTaches(t || [])
      setPhases(ph || [])
      setPhotos(p || [])
      setLoading(false)
    }
    load()
  }, [token])

  if (loading) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <Loader2 size={28} className="animate-spin text-orange-500" />
    </div>
  )

  if (notFound) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 bg-gray-900 border border-white/[0.06] rounded-2xl flex items-center justify-center mx-auto mb-5">
          <Building2 size={28} className="text-gray-600" />
        </div>
        <h1 className="text-lg font-semibold text-gray-300">Chantier introuvable</h1>
        <p className="text-gray-500 mt-1 text-sm">Le lien est invalide ou expiré</p>
      </div>
    </div>
  )

  const status    = statutConfig[chantier!.statut]
  const terminees = taches.filter(t => t.statut === 'termine').length

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <div className="bg-gray-900 border-b border-white/[0.06] sticky top-0 z-10 backdrop-blur-md">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center shadow-lg shadow-orange-500/30">
              <Building2 size={16} className="text-white" />
            </div>
            <span className="font-bold text-white">
              Bati<span className="text-orange-500">Track</span>
            </span>
            <span className="ml-auto text-xs text-gray-500">Suivi en temps réel</span>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8 space-y-4">

        {/* Titre + statut */}
        <div className="bg-gray-900 border border-white/[0.06] rounded-2xl p-5">
          <div className="flex items-start justify-between gap-3 mb-4">
            <h1 className="text-xl font-bold text-white leading-tight">{chantier!.titre}</h1>
            <span className={`text-[11px] px-2.5 py-1 rounded-full font-medium shrink-0 ${status.cls}`}>
              {status.label}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div className="flex items-center gap-2 text-sm text-gray-400">
              <User size={13} className="text-gray-600 shrink-0" />{chantier!.client_nom}
            </div>
            {chantier!.client_tel && (
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Phone size={13} className="text-gray-600 shrink-0" />{chantier!.client_tel}
              </div>
            )}
            {chantier!.adresse && (
              <div className="flex items-center gap-2 text-sm text-gray-400 sm:col-span-2">
                <MapPin size={13} className="text-gray-600 shrink-0" />{chantier!.adresse}
              </div>
            )}
            {chantier!.date_fin_prevue && (
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Calendar size={13} className="text-gray-600 shrink-0" />
                Fin prévue : {new Date(chantier!.date_fin_prevue).toLocaleDateString('fr-MA')}
              </div>
            )}
          </div>
        </div>

        {/* Avancement */}
        <div className="bg-gray-900 border border-white/[0.06] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-white text-sm">Avancement global</h2>
            <span className="text-3xl font-black text-orange-500 tabular-nums">{chantier!.avancement}%</span>
          </div>
          <div className="h-3 bg-white/[0.06] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-orange-500 to-orange-400 rounded-full transition-all duration-700"
              style={{ width: `${chantier!.avancement}%` }}
            />
          </div>
          {taches.length > 0 && (
            <p className="text-xs text-gray-500 mt-2">
              {terminees} tâche{terminees > 1 ? 's' : ''} terminée{terminees > 1 ? 's' : ''} sur {taches.length}
            </p>
          )}
        </div>

        {/* Phases */}
        {phases.length > 0 && (
          <div className="bg-gray-900 border border-white/[0.06] rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-white/[0.04] flex items-center gap-2">
              <Layers size={14} className="text-violet-400" />
              <h2 className="font-semibold text-white text-sm">Phases du chantier</h2>
              <span className="ml-auto text-xs text-gray-500">
                {phases.filter(p => p.statut === 'termine').length}/{phases.length} terminées
              </span>
            </div>
            <div className="divide-y divide-white/[0.03]">
              {phases.map((phase, idx) => {
                const cfg = phaseStatut[phase.statut]
                return (
                  <div key={phase.id} className="flex items-start gap-3 px-5 py-3.5">
                    <div className="flex flex-col items-center gap-1 mt-1 shrink-0">
                      <span className="text-[10px] text-gray-600 font-mono">{String(idx + 1).padStart(2, '0')}</span>
                    </div>
                    <div className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${cfg.dot}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-sm font-medium ${phase.statut === 'termine' ? 'line-through text-gray-500' : 'text-white'}`}>
                          {phase.titre}
                        </span>
                        <span className="text-[10px] text-gray-500">{cfg.label}</span>
                      </div>
                      {phase.description && (
                        <p className="text-xs text-gray-500 mt-0.5">{phase.description}</p>
                      )}
                      {(phase.date_debut || phase.date_fin) && (
                        <p className="text-[10px] text-gray-600 mt-0.5 flex items-center gap-1.5">
                          {phase.date_debut && new Date(phase.date_debut).toLocaleDateString('fr-MA')}
                          {phase.date_debut && phase.date_fin && ' → '}
                          {phase.date_fin && new Date(phase.date_fin).toLocaleDateString('fr-MA')}
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Tâches */}
        {taches.length > 0 && (
          <div className="bg-gray-900 border border-white/[0.06] rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-white/[0.04]">
              <h2 className="font-semibold text-white text-sm">Tâches</h2>
            </div>
            <div className="divide-y divide-white/[0.03]">
              {taches.map(tache => {
                const { icon: Icon, color } = tacheIcon[tache.statut]
                return (
                  <div key={tache.id} className="flex items-center gap-3 px-5 py-3">
                    <Icon size={16} className={`shrink-0 ${color}`} />
                    <span className={`text-sm flex-1 ${tache.statut === 'termine' ? 'line-through text-gray-600' : 'text-gray-300'}`}>
                      {tache.titre}
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full shrink-0 ${
                      tache.statut === 'termine'  ? 'bg-emerald-500/10 text-emerald-400' :
                      tache.statut === 'en_cours' ? 'bg-orange-500/10 text-orange-400'  :
                      'bg-white/5 text-gray-500'
                    }`}>
                      {tache.statut === 'termine' ? 'Terminé' : tache.statut === 'en_cours' ? 'En cours' : 'À faire'}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Photos */}
        {photos.length > 0 && (
          <div className="bg-gray-900 border border-white/[0.06] rounded-2xl p-5">
            <h2 className="font-semibold text-white text-sm mb-4">Photos du chantier</h2>
            <div className="grid grid-cols-3 gap-2">
              {photos.map(photo => (
                <div key={photo.id} className="aspect-square rounded-xl overflow-hidden bg-gray-800">
                  <img
                    src={photo.url}
                    alt={photo.legende || 'Photo chantier'}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="text-center text-xs text-gray-600 pb-6">
          Propulsé par{' '}
          <span className="text-orange-500 font-medium">BatiTrack</span>
          {' '}· Gestion de chantiers 🇲🇦
        </div>
      </div>
    </div>
  )
}
