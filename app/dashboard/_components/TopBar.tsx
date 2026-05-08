'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { useDashboard } from '../../_lib/store'
import { formatCurrency, getCurrentMonthKey, getTransactionsForMonth, computeMonthlyMetrics } from '../../_lib/utils'
import { useMemo } from 'react'
import { useMobileMenu } from './MobileMenuContext'
import HeaderLanguageSwitcher from './HeaderLanguageSwitcher'
import ThemeToggle from './ThemeToggle'

export default function TopBar() {
  const pathname = usePathname()
  const { state } = useDashboard()
  const sym = state.settings.currencySymbol
  const { toggle } = useMobileMenu()
  const tn = useTranslations('nav')
  const tt = useTranslations('topBar')

  const LABELS: Record<string, string> = {
    '/dashboard':              tn('overview'),
    '/dashboard/transactions': tn('transactions'),
    '/dashboard/analytics':    tn('analytics'),
    '/dashboard/categories':   tn('categories'),
    '/dashboard/insights':     tn('insights'),
  }

  const txns = useMemo(
    () => getTransactionsForMonth(state.transactions, getCurrentMonthKey()),
    [state.transactions]
  )
  const m = useMemo(() => computeMonthlyMetrics(txns), [txns])
  const label = LABELS[pathname] ?? 'Dashboard'

  return (
    <header className="sticky top-0 z-30 bg-surface/80 backdrop-blur-xl border-b border-app-border transition-colors duration-300">
      <div className="flex items-center justify-between px-4 sm:px-6 h-12">

        {/* Left: hamburger + breadcrumb */}
        <div className="flex items-center gap-3">
          <button
            onClick={toggle}
            className="lg:hidden flex items-center justify-center w-8 h-8 rounded-lg text-content-3 hover:text-content-2 hover:bg-app-border transition-colors -ml-1"
            aria-label="Open menu"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-[18px] h-[18px]">
              <path fillRule="evenodd" d="M2 4.75A.75.75 0 0 1 2.75 4h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 4.75zm0 10.5a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1-.75-.75zM2 10a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5A.75.75 0 0 1 2 10z" />
            </svg>
          </button>

          <div className="flex items-center gap-2 text-xs text-content-4">
            <Link href="/dashboard" className="hover:text-content-3 transition-colors font-semibold hidden sm:block text-content-3">
              FinTrack
            </Link>
            {pathname !== '/dashboard' && (
              <svg viewBox="0 0 6 10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="w-1.5 h-2.5 opacity-40 hidden sm:block">
                <path d="M1 1l4 4-4 4" />
              </svg>
            )}
            <span className="text-content-1 font-semibold text-sm lg:text-xs">{label}</span>
          </div>
        </div>

        {/* Right: metrics + controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Mobile: net only */}
          <div className="flex sm:hidden items-center gap-1.5 text-[11px]">
            <span className={`font-bold ${m.net >= 0 ? 'text-indigo-500' : 'text-red-500'}`}>
              {m.net >= 0 ? '+' : ''}{formatCurrency(m.net, sym)}
            </span>
            <span className="text-content-4 text-[10px]">{tt('thisMonth')}</span>
          </div>
          {/* Desktop: full metrics */}
          <div className="hidden sm:flex items-center gap-2.5 text-[11px]">
            <span className="flex items-center gap-1 text-emerald-500 font-semibold">
              <svg viewBox="0 0 16 16" fill="currentColor" className="w-2.5 h-2.5 text-emerald-400"><path d="M8 4l4 4H4l4-4z" /></svg>
              {formatCurrency(m.income, sym)}
            </span>
            <span className="text-content-4 opacity-40">·</span>
            <span className="flex items-center gap-1 text-red-500 font-semibold">
              <svg viewBox="0 0 16 16" fill="currentColor" className="w-2.5 h-2.5 text-red-400"><path d="M8 12L4 8h8l-4 4z" /></svg>
              {formatCurrency(m.expenses, sym)}
            </span>
            <span className="text-content-4 opacity-40">·</span>
            <span className={`font-bold ${m.net >= 0 ? 'text-indigo-500' : 'text-red-500'}`}>
              {m.net >= 0 ? '+' : ''}{formatCurrency(m.net, sym)}
            </span>
            <span className="text-content-4 hidden md:block">{tt('thisMonth')}</span>
          </div>

          {/* Theme toggle */}
          <ThemeToggle />

          {/* Language switcher */}
          <HeaderLanguageSwitcher />

          {/* Telegram live badge */}
          {state.settings.telegramConnected && (
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
              <span className="relative flex h-1.5 w-1.5 flex-shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
              </span>
              <span className="hidden sm:block">{tt('live')}</span>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
