'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import {
  LayoutDashboard, HardHat, Users, BarChart3,
  LogOut, ChevronRight, Flame,
} from 'lucide-react'
import { useSidebar } from '@/context/SidebarContext'

const links = [
  { href: '/',          label: 'Dashboard', icon: LayoutDashboard, badge: null },
  { href: '/chantiers', label: 'Chantiers', icon: HardHat,         badge: null },
  { href: '/ouvriers',  label: 'Ouvriers',  icon: Users,           badge: null },
  { href: '/rapports',  label: 'Rapports',  icon: BarChart3,       badge: null },
]

export default function AppSidebar() {
  const pathname = usePathname()
  const router   = useRouter()
  const { isMobileOpen, toggleMobileSidebar } = useSidebar()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  const sidebar = (
    <aside className="flex flex-col w-[260px] h-full bg-gray-950 border-r border-white/[0.06]">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-white/[0.06]">
        <div className="relative w-9 h-9 flex-shrink-0">
          <div className="absolute inset-0 bg-orange-500 rounded-xl rotate-6 opacity-40" />
          <div className="relative w-9 h-9 bg-gradient-to-br from-orange-400 to-orange-600 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/30">
            <Flame size={18} className="text-white" />
          </div>
        </div>
        <div>
          <span className="text-white font-bold text-base tracking-tight">Bati<span className="text-orange-400">Track</span></span>
          <div className="text-[10px] text-gray-500 font-medium tracking-wide uppercase">Gestion BTP</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        <div className="text-[10px] font-semibold text-gray-600 uppercase tracking-widest px-3 mb-3">Navigation</div>
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== '/' && pathname.startsWith(href))
          return (
            <Link
              key={href}
              href={href}
              onClick={() => isMobileOpen && toggleMobileSidebar()}
              className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                active
                  ? 'bg-orange-500/10 text-orange-400'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'
              }`}
            >
              {active && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-orange-400 rounded-r-full" />
              )}
              <Icon size={17} className={active ? 'text-orange-400' : 'text-gray-500 group-hover:text-gray-300'} />
              <span className="flex-1">{label}</span>
              {active && <ChevronRight size={13} className="text-orange-400/60" />}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 pb-5 pt-3 border-t border-white/[0.06]">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-all duration-150"
        >
          <LogOut size={16} />
          <span>Déconnexion</span>
        </button>
      </div>
    </aside>
  )

  return (
    <>
      {/* Desktop */}
      <div className="hidden xl:flex flex-col min-h-screen">
        {sidebar}
      </div>

      {/* Mobile overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 xl:hidden">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={toggleMobileSidebar} />
          <div className="relative h-full">
            {sidebar}
          </div>
        </div>
      )}
    </>
  )
}
