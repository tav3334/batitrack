'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Building2, Mail, Lock, ArrowRight, Eye, EyeOff, Loader2, AlertCircle, HardHat, BarChart3, Users } from 'lucide-react'

const features = [
  { icon: HardHat,   title: 'Suivi chantiers',  desc: 'Avancement en temps réel' },
  { icon: BarChart3, title: 'Rapports auto',     desc: 'KPIs et statistiques' },
  { icon: Users,     title: 'Gestion équipes',   desc: 'Ouvriers & spécialités' },
]

export default function LoginPage() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd]   = useState(false)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const router   = useRouter()
  const supabase = createClient()

  const handleLogin = async () => {
    if (!email || !password) { setError('Veuillez remplir tous les champs'); return }
    setLoading(true); setError('')
    const { error: e } = await supabase.auth.signInWithPassword({ email, password })
    if (e) setError('Email ou mot de passe incorrect')
    else router.push('/')
    setLoading(false)
  }

  const inputClass =
    'w-full bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500/60 transition-all'

  return (
    <div className="min-h-screen bg-gray-950 flex">
      {/* Left — Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/30">
              <Building2 size={20} className="text-white" />
            </div>
            <span className="text-2xl font-bold text-white">
              Bati<span className="text-orange-500">Track</span>
            </span>
          </div>

          <h1 className="text-2xl font-bold text-white mb-1">Bon retour</h1>
          <p className="text-gray-400 text-sm mb-8">Connectez-vous à votre espace de gestion</p>

          {error && (
            <div className="flex items-center gap-2.5 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl px-4 py-3 mb-5">
              <AlertCircle size={15} className="shrink-0" />
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-gray-400 mb-1.5 block uppercase tracking-wide">Email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleLogin()}
                  placeholder="vous@example.com"
                  className={`${inputClass} pl-10 pr-4 py-3`}
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-gray-400 mb-1.5 block uppercase tracking-wide">Mot de passe</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleLogin()}
                  placeholder="••••••••"
                  className={`${inputClass} pl-10 pr-12 py-3`}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(p => !p)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                >
                  {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
          </div>

          <button
            onClick={handleLogin}
            disabled={loading}
            className="w-full mt-6 flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-all hover:shadow-lg hover:shadow-orange-500/25 hover:-translate-y-0.5 active:translate-y-0"
          >
            {loading
              ? <><Loader2 size={16} className="animate-spin" /><span>Connexion...</span></>
              : <><span>Se connecter</span><ArrowRight size={16} /></>
            }
          </button>

          <p className="text-center text-sm text-gray-500 mt-6">
            Pas encore de compte ?{' '}
            <a href="/register" className="text-orange-400 hover:text-orange-300 font-medium transition-colors">
              Créer un compte
            </a>
          </p>
        </div>
      </div>

      {/* Right — Visual panel */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden bg-gray-900 border-l border-white/[0.06] items-center justify-center p-12">
        {/* Background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative text-center max-w-sm">
          {/* Big icon */}
          <div className="w-20 h-20 bg-orange-500/10 ring-1 ring-orange-500/30 rounded-3xl flex items-center justify-center mx-auto mb-8">
            <Building2 size={36} className="text-orange-400" />
          </div>

          <h2 className="text-2xl font-bold text-white mb-3">Gérez vos chantiers comme un pro</h2>
          <p className="text-gray-400 text-sm leading-relaxed mb-10">
            Suivi en temps réel, rapports automatiques, gestion d'équipes — tout en un seul endroit.
          </p>

          {/* Feature list */}
          <div className="space-y-3 text-left">
            {features.map(f => (
              <div key={f.title} className="flex items-center gap-4 bg-white/[0.04] border border-white/[0.06] rounded-xl px-4 py-3.5">
                <div className="w-9 h-9 bg-orange-500/10 ring-1 ring-orange-500/20 rounded-xl flex items-center justify-center shrink-0">
                  <f.icon size={16} className="text-orange-400" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">{f.title}</div>
                  <div className="text-xs text-gray-500">{f.desc}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Stats strip */}
          <div className="mt-8 grid grid-cols-3 gap-3">
            {[['100%', 'Marocain'], ['Gratuit', 'Pour démarrer'], ['24/7', 'Disponible']].map(([val, label]) => (
              <div key={label} className="bg-white/[0.04] border border-white/[0.06] rounded-xl p-3">
                <div className="text-sm font-bold text-orange-400">{val}</div>
                <div className="text-xs text-gray-500 mt-0.5">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
