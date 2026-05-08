import type { Metadata } from 'next'
import { DashboardProvider } from '../_lib/store'
import Sidebar from './_components/Sidebar'
import TopBar from './_components/TopBar'
import { ToastProvider } from './_components/Toast'
import KeyboardShortcuts from './_components/KeyboardShortcuts'
import { MobileMenuProvider } from './_components/MobileMenuContext'
import { ThemeProvider } from './_components/ThemeContext'

export const metadata: Metadata = {
  title: 'FinTrack — Business Dashboard',
  description: 'Track income, expenses, and financial performance in real time.',
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <DashboardProvider>
        <ToastProvider>
          <MobileMenuProvider>
            <div className="min-h-screen bg-bg flex transition-colors duration-300">
              <Sidebar />

              <div className="flex-1 lg:ml-60 flex flex-col min-h-screen overflow-x-hidden">
                {/* Dot-grid background */}
                <div
                  className="pointer-events-none fixed inset-0 lg:ml-60 opacity-[0.018]"
                  style={{
                    backgroundImage: 'radial-gradient(circle, var(--dot-color) 1px, transparent 1px)',
                    backgroundSize: '28px 28px',
                  }}
                />
                <TopBar />
                <main className="flex-1 relative z-10">
                  {children}
                </main>
              </div>

              <KeyboardShortcuts />
            </div>
          </MobileMenuProvider>
        </ToastProvider>
      </DashboardProvider>
    </ThemeProvider>
  )
}
