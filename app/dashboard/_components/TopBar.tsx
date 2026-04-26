'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { useDashboard } from '../../_lib/store'
import { formatCurrency, getCurrentMonthKey, getTransactionsForMonth, computeMonthlyMetrics } from '../../_lib/utils'
import { useMemo } from 'react'
import { useMobileMenu } from './MobileMenuContext'

const LABELS: Record<string, string> = {
  '/dashboard':              'Overview',
  '/dashboard/transactions': 'Transactions',
  '/dashboard/analytics':    'Analytics',
  '/dashboard/categories':   'Categories',
  '/dashboard/insights':     'Smart Insights',
}

export default function TopBar() {
  const pathname = usePathname()
  const { state } = useDashboard()
  const sym = state.settings.currencySymbol
  const { toggle } = useMobileMenu()

  const txns = useMemo(
    () => getTransactionsForMonth(state.transactions, getCurrentMonthKey()),
    [state.transactions]
  )
  const m = useMemo(() => computeMonthlyMetrics(txns), [txns])
  const label = LABELS[pathname] ?? 'Dashboard'

  return (
    <header className="sticky top-0 z-30 bg-[#090912]/80 backdrop-blur-xl border-b border-[#1a1a2a]/60">
      <div className="flex items-center justify-between px-4 sm:px-6 h-12">

        {/* Left: hamburger (mobile) + breadcrumb */}
        <div className="flex items-center gap-3">
          {/* Hamburger — mobile only */}
          <button
            onClick={toggle}
            className="lg:hidden flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-white/[0.06] transition-colors -ml-1"
            aria-label="Open menu"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-4.5 h-4.5">
              <path fillRule="evenodd" d="M2 4.75A.75.75 0 0 1 2.75 4h14.5a.75.75 0 0 1 0 1.5H2.75A.75.75 0 0 1 2 4.75zm0 10.5a.75.75 0 0 1 .75-.75h14.5a.75.75 0 0 1 0 1.5H2.75a.75.75 0 0 1-.75-.75zM2 10a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5A.75.75 0 0 1 2 10z" />
            </svg>
          </button>

          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Link href="/dashboard" className="hover:text-slate-400 transition-colors font-medium hidden sm:block">FinTrack</Link>
            <span className="hidden sm:block">
              {pathname !== '/dashboard' && (
                <svg viewBox="0 0 6 10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="w-1.5 h-2.5 opacity-40 inline mx-1">
                  <path d="M1 1l4 4-4 4" />
                </svg>
              )}
            </span>
            <span className="text-slate-300 font-semibold text-sm sm:text-xs sm:font-medium sm:text-slate-400">{label}</span>
          </div>
        </div>

        {/* Right: live metrics pill */}
        <div className="flex items-center gap-3">
          {/* Compact net on mobile */}
          <div className="flex sm:hidden items-center gap-1.5 text-[11px]">
            <span className={`font-bold ${m.net >= 0 ? 'text-indigo-400' : 'text-red-400'}`}>
              {m.net >= 0 ? '+' : ''}{formatCurrency(m.net, sym)}
            </span>
            <span className="text-slate-700 text-[10px]">net</span>
          </div>

          {/* Full metrics — sm+ */}
          <div className="hidden sm:flex items-center gap-2.5 text-[11px]">
            <span className="flex items-center gap-1 text-emerald-400 font-semibold">
              <span className="text-slate-600">↑</span>{formatCurrency(m.income, sym)}
            </span>
            <span className="text-slate-800">·</span>
            <span className="flex items-center gap-1 text-red-400 font-semibold">
              <span className="text-slate-600">↓</span>{formatCurrency(m.expenses, sym)}
            </span>
            <span className="text-slate-800">·</span>
            <span className={`font-bold ${m.net >= 0 ? 'text-indigo-400' : 'text-red-400'}`}>
              {m.net >= 0 ? '+' : ''}{formatCurrency(m.net, sym)}
            </span>
            <span className="text-slate-700 ml-0.5 hidden md:block">this month</span>
          </div>

          {state.settings.telegramConnected && (
            <div className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-emerald-500/8 border border-emerald-500/15 text-[10px] font-medium text-emerald-500">
              <span className="relative flex h-1.5 w-1.5 flex-shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
              </span>
              <span className="hidden sm:block">Live</span>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
