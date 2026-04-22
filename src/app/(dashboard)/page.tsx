'use client'

import { useQuery } from '@tanstack/react-query'
import { fetchChantiers, queryKeys } from '@/lib/queries'
import Link from 'next/link'
import {
  HardHat, Plus, Clock, CheckCircle2, TrendingUp,
  ArrowUpRight, MapPin, Calendar, Flame, Activity,
} from 'lucide-react'
import type { Chantier, StatutChantier } from '@/lib/types'

const statusConfig: Record<StatutChantier, { label: string; dot: string; badge: string }> = {
  en_cours: { label: 'En cours',  dot: 'bg-blue-400',   badge: 'bg-blue-500/10 text-blue-400 ring-1 ring-blue-500/20' },
  pause:    { label: 'En pause',  dot: 'bg-amber-400',  badge: 'bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/20' },
  termine:  { label: 'Terminé',  dot: 'bg-emerald-400', badge: 'bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20' },
  annule:   { label: 'Annulé',   dot: 'bg-red-400',    badge: 'bg-red-500/10 text-red-400 ring-1 ring-red-500/20' },
}

function StatCard({ label, value, icon: Icon, color, trend }: {
  label: string; value: string | number; icon: React.ElementType; color: string; trend?: string
}) {
  return (
    <div className="group relative bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-white/[0.06] p-5 hover:shadow-lg hover:shadow-gray-100 dark:hover:shadow-none hover:-translate-y-0.5 transition-all duration-200">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon size={18} />
        </div>
        {trend && (
          <span className="flex items-center gap-1 text-xs font-medium text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-full">
            <Activity size={10} /> {trend}
          </span>
        )}
      </div>
      <div className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">{value}</div>
      <div className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{label}</div>
    </div>
  )
}

export default function DashboardPage() {
  const { data: chantiers = [], isLoading } = useQuery<Chantier[]>({
    queryKey: queryKeys.chantiers,
    queryFn: fetchChantiers,
  })

  const stats = {
    total:   chantiers.length,
    enCours: chantiers.filter(c => c.statut === 'en_cours').length,
    termine: chantiers.filter(c => c.statut === 'termine').length,
    avg:     chantiers.length ? Math.round(chantiers.reduce((a, c) => a + c.avancement, 0) / chantiers.length) : 0,
  }

  const recent = chantiers.slice(0, 6)

  return (
    <div className="p-5 md:p-7 space-y-7 max-w-7xl">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
            Bonjour 👋
          </h1>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-0.5 capitalize">
            {new Date().toLocaleDateString('fr-MA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <Link
          href="/chantiers/nouveau"
          className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all hover:shadow-lg hover:shadow-orange-500/25 hover:-translate-y-0.5"
        >
          <Plus size={15} /> Nouveau chantier
        </Link>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Total chantiers" value={stats.total}      icon={HardHat}      color="bg-violet-50 dark:bg-violet-500/10 text-violet-500" />
        <StatCard label="En cours"        value={stats.enCours}    icon={Clock}        color="bg-orange-50 dark:bg-orange-500/10 text-orange-500" />
        <StatCard label="Terminés"        value={stats.termine}    icon={CheckCircle2} color="bg-emerald-50 dark:bg-emerald-500/10 text-emerald-500" />
        <StatCard label="Avancement moy." value={`${stats.avg}%`}  icon={TrendingUp}   color="bg-blue-50 dark:bg-blue-500/10 text-blue-500" />
      </div>

      {/* Recent chantiers */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-white/[0.06] overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50 dark:border-white/[0.04]">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-orange-50 dark:bg-orange-500/10 rounded-lg flex items-center justify-center">
              <Flame size={14} className="text-orange-500" />
            </div>
            <span className="font-semibold text-gray-900 dark:text-white text-sm">Chantiers récents</span>
          </div>
          <Link
            href="/chantiers"
            className="flex items-center gap-1 text-xs font-medium text-orange-500 hover:text-orange-600 transition-colors"
          >
            Voir tout <ArrowUpRight size={13} />
          </Link>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="flex flex-col items-center gap-3">
              <div className="w-7 h-7 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
              <span className="text-sm text-gray-400">Chargement...</span>
            </div>
          </div>
        ) : recent.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
            <div className="w-14 h-14 bg-gray-100 dark:bg-gray-800 rounded-2xl flex items-center justify-center mb-4">
              <HardHat size={24} className="text-gray-300 dark:text-gray-600" />
            </div>
            <p className="font-semibold text-gray-700 dark:text-gray-300 text-sm">Aucun chantier</p>
            <p className="text-xs text-gray-400 mt-1 max-w-[220px]">Créez votre premier chantier pour commencer</p>
            <Link
              href="/chantiers/nouveau"
              className="mt-4 inline-flex items-center gap-1.5 text-orange-500 text-sm font-medium hover:underline"
            >
              <Plus size={13} /> Créer un chantier
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-50 dark:divide-white/[0.03]">
            {recent.map(c => {
              const s = statusConfig[c.statut]
              return (
                <Link
                  key={c.id}
                  href={`/chantiers/${c.id}`}
                  className="group flex items-center gap-4 px-6 py-3.5 hover:bg-gray-50/70 dark:hover:bg-white/[0.02] transition-colors"
                >
                  <div className="w-9 h-9 bg-gradient-to-br from-orange-400/20 to-orange-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <HardHat size={16} className="text-orange-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-sm font-semibold text-gray-900 dark:text-white truncate group-hover:text-orange-500 transition-colors">
                        {c.titre}
                      </span>
                      <span className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${s.badge}`}>
                        <span className={`w-1 h-1 rounded-full ${s.dot}`} />
                        {s.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-400">
                      <span>{c.client_nom}</span>
                      {c.adresse && (
                        <span className="flex items-center gap-1">
                          <MapPin size={9} />{c.adresse}
                        </span>
                      )}
                      {c.date_fin_prevue && (
                        <span className="flex items-center gap-1">
                          <Calendar size={9} />
                          {new Date(c.date_fin_prevue).toLocaleDateString('fr-MA')}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="text-right">
                      <div className="text-sm font-bold text-gray-900 dark:text-white">{c.avancement}%</div>
                      <div className="w-20 h-1 bg-gray-100 dark:bg-white/5 rounded-full overflow-hidden mt-1.5">
                        <div
                          className="h-full bg-orange-500 rounded-full transition-all"
                          style={{ width: `${c.avancement}%` }}
                        />
                      </div>
                    </div>
                    <ArrowUpRight size={14} className="text-gray-300 dark:text-gray-700 group-hover:text-orange-500 transition-colors" />
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
