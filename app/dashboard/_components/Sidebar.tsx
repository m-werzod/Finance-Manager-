'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useMemo } from 'react'
import { useTranslations } from 'next-intl'
import { useDashboard } from '../../_lib/store'
import { formatCurrency, getCurrentMonthKey, getTransactionsForMonth, computeMonthlyMetrics } from '../../_lib/utils'
import { useMobileMenu } from './MobileMenuContext'
import LanguageSwitcher from './LanguageSwitcher'

export default function Sidebar() {
  const pathname = usePathname()
  const { state } = useDashboard()
  const sym = state.settings.currencySymbol
  const { open, close } = useMobileMenu()
  const t  = useTranslations('nav')
  const ts = useTranslations('sidebar')

  useEffect(() => { close() }, [pathname, close])
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  const currMonthTxns = useMemo(
    () => getTransactionsForMonth(state.transactions, getCurrentMonthKey()),
    [state.transactions]
  )
  const metrics = useMemo(() => computeMonthlyMetrics(currMonthTxns), [currMonthTxns])
  const profitMargin = metrics.income > 0 ? (metrics.net / metrics.income) * 100 : 0

  const NAV = [
    {
      href: '/dashboard', label: t('overview'),
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-[18px] h-[18px]">
          <rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      ),
    },
    {
      href: '/dashboard/transactions', label: t('transactions'),
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-[18px] h-[18px]">
          <path d="M8 7h12M8 12h12M8 17h12M4 7h.01M4 12h.01M4 17h.01" />
        </svg>
      ),
    },
    {
      href: '/dashboard/analytics', label: t('analytics'),
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-[18px] h-[18px]">
          <path d="M3 18l5-7 4 4 4-5 5 8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      href: '/dashboard/categories', label: t('categories'),
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-[18px] h-[18px]">
          <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
      ),
    },
    {
      href: '/dashboard/insights', label: t('insights'), badge: 'AI',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-[18px] h-[18px]">
          <path d="M12 2a7 7 0 0 1 7 7c0 2.6-1.4 4.9-3.5 6.2V17a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1v-1.8A7 7 0 0 1 12 2z" />
          <path d="M9 21h6" strokeLinecap="round" />
        </svg>
      ),
    },
  ]

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden" onClick={close} />
      )}

      <aside className={`fixed inset-y-0 left-0 w-64 bg-surface border-r border-app-border flex flex-col z-50 transition-transform duration-300 ease-in-out ${open ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:w-60`}>

        {/* Logo + mobile close */}
        <div className="px-5 py-5 border-b border-app-border flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/25 flex-shrink-0">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-white">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            </div>
            <div>
              <span className="text-sm font-bold text-content-1 tracking-tight">{ts('appName')}</span>
              <span className="block text-[10px] text-content-3 leading-none mt-0.5">{ts('appSub')}</span>
            </div>
          </div>
          <button
            onClick={close}
            className="lg:hidden p-1.5 rounded-lg text-content-3 hover:text-content-2 hover:bg-app-border transition-colors"
            aria-label="Close menu"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
              <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22z" />
            </svg>
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          <p className="px-2 text-[10px] font-semibold text-content-4 uppercase tracking-widest mb-2">{t('menu')}</p>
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
                    ? 'bg-indigo-500/15 text-indigo-500 dark:text-indigo-300 shadow-sm'
                    : 'text-content-3 hover:text-content-2 hover:bg-app-border'
                }`}
              >
                <span className={`transition-colors flex-shrink-0 ${active ? 'text-indigo-500 dark:text-indigo-400' : 'text-content-4 group-hover:text-content-3'}`}>
                  {item.icon}
                </span>
                <span className="flex-1 truncate">{item.label}</span>
                {item.badge && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-500 dark:text-indigo-400 border border-indigo-500/30 flex-shrink-0">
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
        <div className="px-3 pb-3 flex-shrink-0">
          <div className="rounded-2xl bg-surface-raised border border-app-border p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-semibold text-content-4 uppercase tracking-widest">{ts('thisMonth')}</span>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-lg ${
                profitMargin >= 20 ? 'bg-emerald-500/15 text-emerald-500' :
                profitMargin >= 0 ? 'bg-amber-500/15 text-amber-500' :
                'bg-red-500/15 text-red-500'
              }`}>
                {profitMargin.toFixed(0)}% {ts('margin')}
              </span>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[11px] text-content-3">{ts('income')}</span>
                <span className="text-xs font-semibold text-emerald-500">{formatCurrency(metrics.income, sym)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[11px] text-content-3">{ts('expenses')}</span>
                <span className="text-xs font-semibold text-red-500">{formatCurrency(metrics.expenses, sym)}</span>
              </div>
              <div className="border-t border-app-border pt-2 flex justify-between items-center">
                <span className="text-[11px] text-content-2 font-medium">{ts('net')}</span>
                <span className={`text-xs font-bold ${metrics.net >= 0 ? 'text-indigo-500' : 'text-red-500'}`}>
                  {metrics.net >= 0 ? '+' : ''}{formatCurrency(metrics.net, sym)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Language switcher */}
        <div className="px-3 pb-3 flex-shrink-0">
          <LanguageSwitcher />
        </div>

        {/* Telegram status */}
        <div className="px-3 pb-4 flex-shrink-0">
          <div className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border ${
            state.settings.telegramConnected
              ? 'bg-emerald-500/8 border-emerald-500/20'
              : 'bg-surface-raised border-app-border'
          }`}>
            <div className="relative flex-shrink-0">
              <div className={`w-2 h-2 rounded-full ${state.settings.telegramConnected ? 'bg-emerald-500' : 'bg-content-4'}`} />
              {state.settings.telegramConnected && (
                <div className="animate-ping absolute inset-0 rounded-full bg-emerald-400 opacity-60" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-medium text-content-2 truncate">
                {state.settings.telegramConnected ? ts('telegramSynced') : ts('telegramOffline')}
              </p>
              {state.settings.telegramUsername && (
                <p className="text-[10px] text-content-4 truncate">{state.settings.telegramUsername}</p>
              )}
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
