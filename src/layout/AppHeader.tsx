'use client'

import { useState } from 'react'
import { useSidebar } from '@/context/SidebarContext'
import { useTheme } from '@/context/ThemeContext'
import { Menu, Sun, Moon, Bell, Search } from 'lucide-react'
import Link from 'next/link'

export default function AppHeader() {
  const { toggleSidebar, toggleMobileSidebar } = useSidebar()
  const { theme, toggleTheme } = useTheme()
  const [searchOpen, setSearchOpen] = useState(false)

  const handleToggle = () => {
    if (typeof window !== 'undefined' && window.innerWidth >= 1280) {
      toggleSidebar()
    } else {
      toggleMobileSidebar()
    }
  }

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between px-4 md:px-6 h-14 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md border-b border-gray-100 dark:border-white/[0.06]">
      {/* Left */}
      <div className="flex items-center gap-3">
        <button
          onClick={handleToggle}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
        >
          <Menu size={18} />
        </button>

        {/* Search bar — desktop */}
        <div className="hidden md:flex items-center gap-2 h-9 px-3 bg-gray-100 dark:bg-white/5 rounded-xl border border-transparent hover:border-gray-200 dark:hover:border-white/10 transition-colors cursor-text w-56 xl:w-72"
          onClick={() => setSearchOpen(true)}
        >
          <Search size={14} className="text-gray-400 flex-shrink-0" />
          <span className="text-sm text-gray-400 flex-1">Rechercher...</span>
          <kbd className="hidden xl:inline-flex items-center gap-0.5 text-[10px] text-gray-400 bg-white dark:bg-white/10 border border-gray-200 dark:border-white/10 rounded px-1.5 py-0.5 font-mono">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-1.5">
        {/* Search mobile */}
        <button className="md:hidden w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 transition-colors">
          <Search size={17} />
        </button>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
          title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        {/* Notifs */}
        <button className="relative w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 transition-colors">
          <Bell size={17} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-orange-500 rounded-full" />
        </button>

        {/* Divider */}
        <div className="w-px h-5 bg-gray-200 dark:bg-white/10 mx-1" />

        {/* Avatar */}
        <button className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 transition-colors">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white text-xs font-bold">
            T
          </div>
          <span className="hidden sm:block text-sm font-medium text-gray-700 dark:text-gray-300">Tariq</span>
        </button>
      </div>
    </header>
  )
}
