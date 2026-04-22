'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchChantiers, queryKeys } from '@/lib/queries'
import Link from 'next/link'
import { Plus, HardHat, Search, MapPin, Calendar, ArrowUpRight, SlidersHorizontal } from 'lucide-react'
import type { Chantier, StatutChantier } from '@/lib/types'

const statusConfig: Record<StatutChantier, { label: string; dot: string; badge: string; bar: string }> = {
  en_cours: { label: 'En cours',  dot: 'bg-blue-400',    badge: 'bg-blue-500/10 text-blue-400 ring-1 ring-blue-500/20',    bar: 'bg-blue-500' },
  pause:    { label: 'En pause',  dot: 'bg-amber-400',   badge: 'bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/20',  bar: 'bg-amber-500' },
  termine:  { label: 'Terminé',  dot: 'bg-emerald-400', badge: 'bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20', bar: 'bg-emerald-500' },
  annule:   { label: 'Annulé',   dot: 'bg-red-400',     badge: 'bg-red-500/10 text-red-400 ring-1 ring-red-500/20',        bar: 'bg-red-500' },
}

const FILTERS = ['Tous', 'En cours', 'En pause', 'Terminé', 'Annulé']

export default function ChantiersPage() {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('Tous')

  const { data: chantiers = [], isLoading } = useQuery<Chantier[]>({
    queryKey: queryKeys.chantiers,
    queryFn: fetchChantiers,
  })

  const filtered = chantiers.filter(c => {
    const matchSearch = c.titre.toLowerCase().includes(search.toLowerCase())
      || c.client_nom.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'Tous' || statusConfig[c.statut].label === filter
    return matchSearch && matchFilter
  })

  return (
    <div className="p-5 md:p-7 space-y-6 max-w-7xl">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">Chantiers</h1>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-0.5">
            {chantiers.length} chantier{chantiers.length > 1 ? 's' : ''} au total
          </p>
        </div>
        <Link
          href="/chantiers/nouveau"
          className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all hover:shadow-lg hover:shadow-orange-500/25 hover:-translate-y-0.5"
        >
          <Plus size={15} /> Nouveau chantier
        </Link>
      </div>

      {/* Search + Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Rechercher..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-white/[0.08] rounded-xl text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 transition-colors"
          />
        </div>
        <div className="flex items-center gap-1.5 p-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-white/[0.08] rounded-xl">
          <SlidersHorizontal size={14} className="text-gray-400 ml-1.5 flex-shrink-0" />
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filter === f
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-7 h-7 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-14 h-14 bg-gray-100 dark:bg-gray-800 rounded-2xl flex items-center justify-center mb-4">
            <HardHat size={24} className="text-gray-300 dark:text-gray-600" />
          </div>
          <p className="font-semibold text-gray-700 dark:text-gray-300 text-sm">Aucun chantier trouvé</p>
          <p className="text-xs text-gray-400 mt-1">Essayez une autre recherche</p>
          <Link href="/chantiers/nouveau" className="mt-4 inline-flex items-center gap-1.5 text-orange-500 text-sm font-medium hover:underline">
            <Plus size={13} /> Créer un chantier
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(c => {
            const s = statusConfig[c.statut]
            return (
              <Link
                key={c.id}
                href={`/chantiers/${c.id}`}
                className="group bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-white/[0.06] p-5 hover:shadow-lg hover:shadow-gray-100 dark:hover:shadow-none hover:-translate-y-0.5 hover:border-orange-200 dark:hover:border-orange-500/20 transition-all duration-200"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-orange-400/20 to-orange-500/10 rounded-xl flex items-center justify-center">
                    <HardHat size={18} className="text-orange-500" />
                  </div>
                  <span className={`inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full font-medium ${s.badge}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
                    {s.label}
                  </span>
                </div>

                <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-orange-500 transition-colors text-sm mb-2 line-clamp-1">
                  {c.titre}
                </h3>

                <div className="space-y-1 mb-4">
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
                    <HardHat size={10} className="flex-shrink-0 text-gray-400" />
                    {c.client_nom}
                  </div>
                  {c.adresse && (
                    <div className="flex items-center gap-1.5 text-xs text-gray-400">
                      <MapPin size={10} className="flex-shrink-0" />{c.adresse}
                    </div>
                  )}
                  {c.date_fin_prevue && (
                    <div className="flex items-center gap-1.5 text-xs text-gray-400">
                      <Calendar size={10} className="flex-shrink-0" />
                      Fin : {new Date(c.date_fin_prevue).toLocaleDateString('fr-MA')}
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs text-gray-400">Avancement</span>
                    <span className="text-xs font-bold text-gray-900 dark:text-white">{c.avancement}%</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 dark:bg-white/5 rounded-full overflow-hidden">
                    <div className={`h-full ${s.bar} rounded-full transition-all`} style={{ width: `${c.avancement}%` }} />
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-50 dark:border-white/[0.04] flex items-center justify-between">
                  <span className="text-xs text-gray-300 dark:text-gray-600">
                    {new Date(c.created_at).toLocaleDateString('fr-MA')}
                  </span>
                  <ArrowUpRight size={13} className="text-gray-300 dark:text-gray-600 group-hover:text-orange-500 transition-colors" />
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
