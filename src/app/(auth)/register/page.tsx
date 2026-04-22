'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import {
  Building2, Mail, Lock, User, Phone, ArrowRight,
  Eye, EyeOff, Loader2, AlertCircle, CheckCircle2,
} from 'lucide-react'

const perks = [
  'Aucune carte bancaire requise',
  '1 chantier gratuit pour toujours',
  'Support en français & arabe',
  'Données hébergées au Maroc',
]

export default function RegisterPage() {
  const [form, setForm]       = useState({ nom: '', email: '', telephone: '', password: '' })
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const router   = useRouter()
  const supabase = createClient()

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }))

  const handleRegister = async () => {
    if (!form.nom || !form.email || !form.password) {
      setError('Veuillez remplir tous les champs obligatoires')
      return
    }
    setLoading(true); setError('')
    const { data, error: e } = await supabase.auth.signUp({ email: form.email, password: form.password })
    if (e) { setError(e.message); setLoading(false); return }
    if (data.user) {
      await supabase.from('users').insert({
        id: data.user.id, email: form.email, nom: form.nom,
        telephone: form.telephone, plan: 'gratuit',
      })
      router.push('/')
    }
    setLoading(false)
  }

  const inputClass =
    'w-full bg-white/[0.04] border border-white/[0.08] rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 focus:border-orange-500/60 transition-all'

  const fields = [
    { label: 'Nom complet',  key: 'nom',       type: 'text',  icon: User,  placeholder: 'Karim Alaoui',     required: true },
    { label: 'Email',        key: 'email',     type: 'email', icon: Mail,  placeholder: 'vous@example.com', required: true },
    { label: 'Téléphone',   key: 'telephone', type: 'tel',   icon: Phone, placeholder: '0661234567',       required: false },
  ]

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

          <h1 className="text-2xl font-bold text-white mb-1">Créer votre compte</h1>
          <p className="text-gray-400 text-sm mb-8">Gratuit pour commencer, sans carte bancaire</p>

          {error && (
            <div className="flex items-center gap-2.5 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl px-4 py-3 mb-5">
              <AlertCircle size={15} className="shrink-0" />
              {error}
            </div>
          )}

          <div className="space-y-4">
            {fields.map(f => (
              <div key={f.key}>
                <label className="text-xs font-medium text-gray-400 mb-1.5 block uppercase tracking-wide">
                  {f.label}{f.required && <span className="text-orange-500 ml-0.5">*</span>}
                </label>
                <div className="relative">
                  <f.icon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
                  <input
                    type={f.type}
                    value={form[f.key as keyof typeof form]}
                    onChange={e => set(f.key, e.target.value)}
                    placeholder={f.placeholder}
                    className={`${inputClass} pl-10 pr-4 py-3`}
                  />
                </div>
              </div>
            ))}

            <div>
              <label className="text-xs font-medium text-gray-400 mb-1.5 block uppercase tracking-wide">
                Mot de passe<span className="text-orange-500 ml-0.5">*</span>
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => set('password', e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleRegister()}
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
            onClick={handleRegister}
            disabled={loading}
            className="w-full mt-6 flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-all hover:shadow-lg hover:shadow-orange-500/25 hover:-translate-y-0.5 active:translate-y-0"
          >
            {loading
              ? <><Loader2 size={16} className="animate-spin" /><span>Création...</span></>
              : <><span>Créer mon compte</span><ArrowRight size={16} /></>
            }
          </button>

          <p className="text-center text-sm text-gray-500 mt-6">
            Déjà un compte ?{' '}
            <a href="/login" className="text-orange-400 hover:text-orange-300 font-medium transition-colors">
              Se connecter
            </a>
          </p>
        </div>
      </div>

      {/* Right — Visual panel */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden bg-gray-900 border-l border-white/[0.06] items-center justify-center p-12">
        {/* Background glows */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-56 h-56 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative text-center max-w-sm">
          <div className="w-20 h-20 bg-orange-500/10 ring-1 ring-orange-500/30 rounded-3xl flex items-center justify-center mx-auto mb-8">
            <Building2 size={36} className="text-orange-400" />
          </div>

          <h2 className="text-2xl font-bold text-white mb-3">Commencez gratuitement</h2>
          <p className="text-gray-400 text-sm leading-relaxed mb-8">
            Rejoignez les entrepreneurs BTP marocains qui digitalisent leurs chantiers.
          </p>

          {/* Perks */}
          <div className="space-y-2.5 text-left">
            {perks.map(perk => (
              <div key={perk} className="flex items-center gap-3 bg-white/[0.04] border border-white/[0.06] rounded-xl px-4 py-3">
                <div className="w-6 h-6 bg-green-500/10 ring-1 ring-green-500/20 rounded-lg flex items-center justify-center shrink-0">
                  <CheckCircle2 size={13} className="text-green-400" />
                </div>
                <span className="text-sm text-gray-300">{perk}</span>
              </div>
            ))}
          </div>

          {/* Stats */}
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
