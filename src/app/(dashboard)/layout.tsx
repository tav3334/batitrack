'use client'
import { SidebarProvider } from '@/context/SidebarContext'
import { ThemeProvider } from '@/context/ThemeContext'
import { QueryProvider } from '@/lib/QueryProvider'
import AppSidebar from '@/layout/AppSidebar'
import AppHeader from '@/layout/AppHeader'
import Backdrop from '@/layout/Backdrop'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <QueryProvider>
      <ThemeProvider>
        <SidebarProvider>
          <div className='min-h-screen xl:flex'>
            <AppSidebar />
            <Backdrop />
            <div className='flex flex-1 flex-col'>
              <AppHeader />
              <main className='p-4 mx-auto w-full max-w-screen-2xl md:p-6'>
                {children}
              </main>
            </div>
          </div>
        </SidebarProvider>
      </ThemeProvider>
    </QueryProvider>
  )
}
