'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
import { useDashboard } from '../../_lib/store'
import { formatCurrency, getCurrentMonthKey, getTransactionsForMonth, computeMonthlyMetrics } from '../../_lib/utils'
import { useMemo } from 'react'
import { useMobileMenu } from './MobileMenuContext'

const NAV = [
  {
    href: '/dashboard',
    label: 'Overview',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-[18px] h-[18px]">
        <rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    ),
  },
  {
    href: '/dashboard/transactions',
    label: 'Transactions',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-[18px] h-[18px]">
        <path d="M8 7h12M8 12h12M8 17h12M4 7h.01M4 12h.01M4 17h.01" />
      </svg>
    ),
  },
  {
    href: '/dashboard/analytics',
    label: 'Analytics',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-[18px] h-[18px]">
        <path d="M3 18l5-7 4 4 4-5 5 8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    href: '/dashboard/categories',
    label: 'Categories',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-[18px] h-[18px]">
        <path d="M7 7h.01M12 12h.01M17 17h.01" strokeLinecap="round" />
        <path d="M3.5 3.5h5v5h-5zM10.5 10.5h3v3h-3zM15.5 15.5h5v5h-5z" />
      </svg>
    ),
  },
  {
    href: '/dashboard/insights',
    label: 'Smart Insights',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className="w-[18px] h-[18px]">
        <path d="M12 2a7 7 0 0 1 7 7c0 2.6-1.4 4.9-3.5 6.2V17a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1v-1.8A7 7 0 0 1 12 2z" />
        <path d="M9 21h6" strokeLinecap="round" />
      </svg>
    ),
    badge: 'AI',
  },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { state } = useDashboard()
  const sym = state.settings.currencySymbol
  const { open, close } = useMobileMenu()

  // Close drawer on route change (mobile)
  useEffect(() => { close() }, [pathname, close])

  // Prevent body scroll when mobile drawer is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [open])

  const currMonthTxns = useMemo(
    () => getTransactionsForMonth(state.transactions, getCurrentMonthKey()),
    [state.transactions]
  )
  const metrics = useMemo(() => computeMonthlyMetrics(currMonthTxns), [currMonthTxns])
  const profitMargin = metrics.income > 0 ? (metrics.net / metrics.income) * 100 : 0

  return (
    <>
      {/* Mobile backdrop overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={close}
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={`
          fixed inset-y-0 left-0 w-64 bg-[#0a0a14] border-r border-[#1a1a2a] flex flex-col z-50
          transition-transform duration-300 ease-in-out
          ${open ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:w-60
        `}
      >
        {/* Logo + mobile close */}
        <div className="px-5 py-5 border-b border-[#1a1a2a] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/25 flex-shrink-0">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-white">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 14H11v-2h2v2zm0-4H11V7h2v5z" />
              </svg>
            </div>
            <div>
              <span className="text-sm font-bold text-white tracking-tight">FinTrack</span>
              <span className="block text-[10px] text-slate-600 leading-none">Business Dashboard</span>
            </div>
          </div>
          {/* Close button — mobile only */}
          <button
            onClick={close}
            className="lg:hidden p-1.5 rounded-lg text-slate-600 hover:text-slate-300 hover:bg-white/[0.06] transition-colors"
            aria-label="Close menu"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
              <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22z" />
            </svg>
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          <p className="px-2 text-[10px] font-semibold text-slate-700 uppercase tracking-widest mb-2">Menu</p>
          {NAV.map(item => {
            const active = item.href === '/dashboard'
              ? pathname === '/dashboard'
              : pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 group relative ${
                  active
                    ? 'bg-indigo-500/15 text-indigo-300 shadow-sm'
                    : 'text-slate-500 hover:text-slate-300 hover:bg-white/[0.04]'
                }`}
              >
                <span className={`transition-colors flex-shrink-0 ${active ? 'text-indigo-400' : 'text-slate-600 group-hover:text-slate-400'}`}>
                  {item.icon}
                </span>
                <span className="flex-1 truncate">{item.label}</span>
                {item.badge && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex-shrink-0">
                    {item.badge}
                  </span>
                )}
                {active && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-indigo-500 rounded-r-full" />
                )}
              </Link>
            )
          })}
        </nav>

        {/* Month snapshot */}
        <div className="px-3 pb-3">
          <div className="rounded-2xl bg-[#0e0e18] border border-[#1a1a2a] p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest">This Month</span>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-lg ${
                profitMargin >= 20 ? 'bg-emerald-500/15 text-emerald-400' :
                profitMargin >= 0  ? 'bg-amber-500/15 text-amber-400'    :
                                     'bg-red-500/15 text-red-400'
              }`}>
                {profitMargin.toFixed(0)}% margin
              </span>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[11px] text-slate-600">Income</span>
                <span className="text-xs font-semibold text-emerald-400">{formatCurrency(metrics.income, sym)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[11px] text-slate-600">Expenses</span>
                <span className="text-xs font-semibold text-red-400">{formatCurrency(metrics.expenses, sym)}</span>
              </div>
              <div className="border-t border-[#1e1e2e] pt-2 flex justify-between items-center">
                <span className="text-[11px] text-slate-500 font-medium">Net</span>
                <span className={`text-xs font-bold ${metrics.net >= 0 ? 'text-indigo-400' : 'text-red-400'}`}>
                  {metrics.net >= 0 ? '+' : ''}{formatCurrency(metrics.net, sym)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Telegram status */}
        <div className="px-3 pb-4">
          <div className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border ${
            state.settings.telegramConnected
              ? 'bg-emerald-500/5 border-emerald-500/15'
              : 'bg-[#0e0e18] border-[#1a1a2a]'
          }`}>
            <div className="relative flex-shrink-0">
              <div className={`w-2 h-2 rounded-full ${state.settings.telegramConnected ? 'bg-emerald-400' : 'bg-slate-600'}`} />
              {state.settings.telegramConnected && (
                <div className="animate-ping absolute inset-0 rounded-full bg-emerald-400 opacity-60" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-medium text-slate-400 truncate">
                {state.settings.telegramConnected ? 'Telegram synced' : 'Telegram offline'}
              </p>
              {state.settings.telegramUsername && (
                <p className="text-[10px] text-slate-700 truncate">{state.settings.telegramUsername}</p>
              )}
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
