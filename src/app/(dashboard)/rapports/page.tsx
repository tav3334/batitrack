'use client'

import { useQuery } from '@tanstack/react-query'
import { fetchChantiers, queryKeys } from '@/lib/queries'
import type { Chantier, StatutChantier } from '@/lib/types'
import {
  BarChart3, TrendingUp, CheckCircle2, Clock, PauseCircle,
  XCircle, HardHat, Calendar, Loader2, AlertTriangle,
} from 'lucide-react'

const statusConfig: Record<StatutChantier, { label: string; ring: string; bar: string; icon: React.ElementType }> = {
  en_cours: { label: 'En cours',  ring: 'ring-blue-500/30 text-blue-400',   bar: 'bg-blue-500',   icon: Clock },
  pause:    { label: 'En pause',  ring: 'ring-amber-500/30 text-amber-400', bar: 'bg-amber-500',  icon: PauseCircle },
  termine:  { label: 'Terminé',  ring: 'ring-green-500/30 text-green-400', bar: 'bg-green-500',  icon: CheckCircle2 },
  annule:   { label: 'Annulé',   ring: 'ring-red-500/30 text-red-400',     bar: 'bg-red-500',    icon: XCircle },
}

function Bar({ value, color }: { value: number; color: string }) {
  return (
    <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
      <div className={`h-full ${color} rounded-full transition-all duration-700`} style={{ width: `${value}%` }} />
    </div>
  )
}

function Spinner() {
  return (
    <div className="flex items-center justify-center py-24">
      <Loader2 size={28} className="animate-spin text-orange-500" />
    </div>
  )
}

export default function RapportsPage() {
  const { data: chantiers = [], isLoading, isError } = useQuery<Chantier[]>({
    queryKey: queryKeys.chantiers,
    queryFn: fetchChantiers,
  })

  const total         = chantiers.length
  const enCours       = chantiers.filter(c => c.statut === 'en_cours').length
  const termines      = chantiers.filter(c => c.statut === 'termine').length
  const enPause       = chantiers.filter(c => c.statut === 'pause').length
  const annules       = chantiers.filter(c => c.statut === 'annule').length
  const avgAvancement = total ? Math.round(chantiers.reduce((a, c) => a + c.avancement, 0) / total) : 0
  const tauxReussite  = total ? Math.round((termines / total) * 100) : 0

  const chantiersEnCours = chantiers
    .filter(c => c.statut === 'en_cours')
    .sort((a, b) => b.avancement - a.avancement)

  const chantiersRecents = [...chantiers]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5)

  if (isLoading) return <Spinner />

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3 text-red-400">
        <AlertTriangle size={32} />
        <p className="text-sm">Erreur lors du chargement des données</p>
      </div>
    )
  }

  const kpis = [
    { label: 'Total chantiers',  value: total,             icon: HardHat,      accent: 'text-violet-400', bg: 'bg-violet-500/10', ring: 'ring-violet-500/20' },
    { label: 'En cours',         value: enCours,           icon: Clock,        accent: 'text-orange-400', bg: 'bg-orange-500/10', ring: 'ring-orange-500/20' },
    { label: 'Terminés',         value: termines,          icon: CheckCircle2, accent: 'text-green-400',  bg: 'bg-green-500/10',  ring: 'ring-green-500/20'  },
    { label: 'Avancement moyen', value: `${avgAvancement}%`, icon: BarChart3,  accent: 'text-blue-400',   bg: 'bg-blue-500/10',   ring: 'ring-blue-500/20'   },
  ]

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Rapports</h1>
        <p className="text-sm text-gray-400 mt-0.5">Vue d'ensemble de l'activité chantiers</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k, i) => (
          <div
            key={i}
            className="bg-gray-900 border border-white/[0.06] rounded-2xl p-5 hover:-translate-y-0.5 transition-transform duration-200"
          >
            <div className={`w-10 h-10 ${k.bg} ring-1 ${k.ring} rounded-xl flex items-center justify-center mb-4`}>
              <k.icon size={18} className={k.accent} />
            </div>
            <div className="text-2xl font-bold text-white">{k.value}</div>
            <div className="text-sm text-gray-400 mt-0.5">{k.label}</div>
          </div>
        ))}
      </div>

      {/* Répartition + Indicateurs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Répartition par statut */}
        <div className="bg-gray-900 border border-white/[0.06] rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-5 flex items-center gap-2 text-sm">
            <TrendingUp size={15} className="text-orange-500" />
            Répartition par statut
          </h2>
          {total === 0 ? (
            <p className="text-gray-500 text-sm text-center py-8">Aucun chantier enregistré</p>
          ) : (
            <div className="space-y-5">
              {(Object.entries(statusConfig) as [StatutChantier, typeof statusConfig[StatutChantier]][]).map(([key, cfg]) => {
                const count = chantiers.filter(c => c.statut === key).length
                const pct   = total ? Math.round((count / total) * 100) : 0
                return (
                  <div key={key}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ring-1 bg-white/[0.04] ${cfg.ring}`}>
                          <cfg.icon size={11} />
                          {cfg.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-white">{count}</span>
                        <span className="text-xs text-gray-500 w-8 text-right">{pct}%</span>
                      </div>
                    </div>
                    <Bar value={pct} color={cfg.bar} />
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Indicateurs clés */}
        <div className="bg-gray-900 border border-white/[0.06] rounded-2xl p-6">
          <h2 className="font-semibold text-white mb-5 flex items-center gap-2 text-sm">
            <CheckCircle2 size={15} className="text-green-500" />
            Indicateurs clés
          </h2>
          <div className="space-y-6">
            <div className="text-center py-4">
              <div className="text-6xl font-bold text-orange-500 tabular-nums">{tauxReussite}%</div>
              <div className="text-sm text-gray-400 mt-1.5">Taux de complétion</div>
              <div className="mt-4 px-2">
                <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-orange-500 to-orange-400 rounded-full transition-all duration-700"
                    style={{ width: `${tauxReussite}%` }}
                  />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-white/[0.06]">
              <div className="bg-white/[0.03] rounded-xl p-4 text-center ring-1 ring-amber-500/20">
                <div className="text-2xl font-bold text-amber-400">{enPause}</div>
                <div className="text-xs text-gray-400 mt-0.5">En pause</div>
              </div>
              <div className="bg-white/[0.03] rounded-xl p-4 text-center ring-1 ring-red-500/20">
                <div className="text-2xl font-bold text-red-400">{annules}</div>
                <div className="text-xs text-gray-400 mt-0.5">Annulés</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Chantiers en cours — classés par avancement */}
      {chantiersEnCours.length > 0 && (
        <div className="bg-gray-900 border border-white/[0.06] rounded-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-white/[0.06] flex items-center gap-2">
            <Clock size={15} className="text-orange-500" />
            <h2 className="font-semibold text-white text-sm">Chantiers en cours — avancement</h2>
            <span className="ml-auto text-xs text-gray-500">{chantiersEnCours.length} chantier{chantiersEnCours.length > 1 ? 's' : ''}</span>
          </div>
          <div className="divide-y divide-white/[0.04]">
            {chantiersEnCours.map((c, idx) => (
              <div key={c.id} className="px-6 py-4 hover:bg-white/[0.02] transition-colors">
                <div className="flex items-center justify-between mb-2.5">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs text-gray-600 font-mono w-4 shrink-0">#{idx + 1}</span>
                    <div className="min-w-0">
                      <div className="font-medium text-sm text-white truncate">{c.titre}</div>
                      <div className="text-xs text-gray-500">{c.client_nom}</div>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-orange-400 tabular-nums ml-4 shrink-0">{c.avancement}%</span>
                </div>
                <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-orange-500 to-orange-400 rounded-full transition-all duration-700"
                    style={{ width: `${c.avancement}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Chantiers récents */}
      <div className="bg-gray-900 border border-white/[0.06] rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/[0.06] flex items-center gap-2">
          <Calendar size={15} className="text-violet-400" />
          <h2 className="font-semibold text-white text-sm">Derniers chantiers créés</h2>
        </div>
        {chantiersRecents.length === 0 ? (
          <div className="px-6 py-10 text-center text-gray-500 text-sm">Aucun chantier</div>
        ) : (
          <div className="divide-y divide-white/[0.04]">
            {chantiersRecents.map(c => {
              const cfg  = statusConfig[c.statut]
              const Icon = cfg.icon
              return (
                <div key={c.id} className="flex items-center gap-4 px-6 py-3.5 hover:bg-white/[0.02] transition-colors">
                  <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-full ring-1 bg-white/[0.04] ${cfg.ring} shrink-0`}>
                    <Icon size={10} />
                    {cfg.label}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-white truncate">{c.titre}</div>
                    <div className="text-xs text-gray-500">{c.client_nom}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs text-gray-500">
                      {new Date(c.created_at).toLocaleDateString('fr-MA')}
                    </div>
                    <div className="text-xs font-semibold text-orange-400 tabular-nums">{c.avancement}%</div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
