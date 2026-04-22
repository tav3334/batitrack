import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'BatiTrack — Gestion de chantiers',
  description: 'Plateforme de gestion de chantiers BTP pour les professionnels marocains',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${inter.variable} h-full`}>
      <body className="h-full bg-gray-50 dark:bg-gray-950 antialiased">{children}</body>
    </html>
  )
}
