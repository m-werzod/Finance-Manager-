'use client'

import { useMemo, useState } from 'react'
import { useTranslations } from 'next-intl'
import { useDashboard, useCategories } from '../_lib/store'
import QuickAdd from './_components/QuickAdd'
import CategoryIcon from './_components/CategoryIcon'
import {
  formatCurrency, formatDateShort, pctChange,
  getCurrentMonthKey, getPreviousMonthKey, getMonthLabel,
  getTransactionsForMonth, computeMonthlyMetrics,
  getLast6Months, getCategoryBreakdown, uid,
} from '../_lib/utils'
import { useToast } from './_components/Toast'
import { Transaction } from '../_lib/types'

function SparkBar({ values, color }: { values: number[]; color: string }) {
  const max = Math.max(...values, 1)
  return (
    <div className="flex items-end gap-0.5 h-10">
      {values.map((v, i) => (
        <div key={i} className="flex-1 rounded-sm transition-all duration-300"
          style={{ height: `${Math.max(4, (v / max) * 100)}%`, background: color, opacity: i === values.length - 1 ? 1 : 0.35 }} />
      ))}
    </div>
  )
}

function MetricCard({ label, value, prev, curr, sparkValues, color, icon }: {
  label: string; value: string; prev: number; curr: number; sparkValues: number[]; color: string; icon: React.ReactNode
}) {
  const pct = pctChange(curr, prev)
  const up  = pct >= 0
  return (
    <div className="bg-surface border border-app-border rounded-2xl p-5 hover:border-app-border-strong transition-all duration-200">
      <div className="flex items-start justify-between mb-4">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${color}15` }}>
          {icon}
        </div>
        {prev > 0 && (
          <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg ${up ? 'bg-emerald-500/12 text-emerald-500' : 'bg-red-500/12 text-red-500'}`}>
            {up ? (
              <svg viewBox="0 0 16 16" fill="currentColor" className="w-2.5 h-2.5"><path d="M8 4l4 4H4l4-4z" /></svg>
            ) : (
              <svg viewBox="0 0 16 16" fill="currentColor" className="w-2.5 h-2.5"><path d="M8 12L4 8h8l-4 4z" /></svg>
            )}
            {Math.abs(pct).toFixed(1)}%
          </span>
        )}
      </div>
      <p className="text-2xl font-black text-content-1 tracking-tight mb-1">{value}</p>
      <p className="text-xs text-content-3 mb-3">{label}</p>
      <SparkBar values={sparkValues} color={color} />
    </div>
  )
}

function Onboarding({ onComplete }: { onComplete: () => void }) {
  const t = useTranslations('overview.onboarding')
  const features = [
    {
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-indigo-500">
          <path d="M3 18l5-7 4 4 4-5 5 8" />
        </svg>
      ),
      color: '#6366f1',
      title: t('feature1Title'),
      desc: t('feature1Desc'),
    },
    {
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-emerald-500">
          <path d="M21.73 18l-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      ),
      color: '#10b981',
      title: t('feature2Title'),
      desc: t('feature2Desc'),
    },
    {
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-violet-500">
          <path d="M12 2a7 7 0 0 1 7 7c0 2.6-1.4 4.9-3.5 6.2V17a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1v-1.8A7 7 0 0 1 12 2z" />
          <path d="M9 21h6" />
        </svg>
      ),
      color: '#8b5cf6',
      title: t('feature3Title'),
      desc: t('feature3Desc'),
    },
  ]

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] p-8 text-center animate-fade-up">
      <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500/20 to-violet-600/20 border border-indigo-500/20 flex items-center justify-center mb-6 shadow-xl shadow-indigo-500/10">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-9 h-9 text-indigo-500">
          <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      </div>
      <h1 className="text-2xl font-black text-content-1 mb-3">{t('title')}</h1>
      <p className="text-content-3 text-sm max-w-sm mb-8 leading-relaxed">{t('subtitle')}</p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 w-full max-w-lg text-left">
        {features.map(f => (
          <div key={f.title} className="bg-surface border border-app-border rounded-2xl p-4">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ background: `${f.color}15` }}>
              {f.icon}
            </div>
            <p className="text-sm font-semibold text-content-1 mb-1">{f.title}</p>
            <p className="text-xs text-content-3 leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>
      <button onClick={onComplete} className="px-8 py-3.5 bg-indigo-500 hover:bg-indigo-400 text-white font-bold rounded-2xl text-sm transition-all shadow-xl shadow-indigo-500/25 hover:-translate-y-0.5">
        {t('getStarted')}
      </button>
    </div>
  )
}

export default function OverviewPage() {
  const { state, dispatch } = useDashboard()
  const categories = useCategories()
  const toast = useToast()
  const t = useTranslations('overview')
  const tc = useTranslations('common')
  const sym = state.settings.currencySymbol
  const [showQuickAdd, setShowQuickAdd] = useState(false)
  const [syncLoading, setSyncLoading] = useState(false)

  const months6 = useMemo(() => getLast6Months(), [])
  const currKey  = getCurrentMonthKey()
  const prevKey  = getPreviousMonthKey()

  const currTxns = useMemo(() => getTransactionsForMonth(state.transactions, currKey), [state.transactions, currKey])
  const prevTxns = useMemo(() => getTransactionsForMonth(state.transactions, prevKey), [state.transactions, prevKey])
  const curr = useMemo(() => computeMonthlyMetrics(currTxns), [currTxns])
  const prev = useMemo(() => computeMonthlyMetrics(prevTxns), [prevTxns])

  const sparkIncome   = useMemo(() => months6.map(k => getTransactionsForMonth(state.transactions, k).filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)), [state.transactions, months6])
  const sparkExpenses = useMemo(() => months6.map(k => getTransactionsForMonth(state.transactions, k).filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)), [state.transactions, months6])
  const sparkNet      = useMemo(() => months6.map((_, i) => Math.max(0, sparkIncome[i] - sparkExpenses[i])), [sparkIncome, sparkExpenses])

  const topExpenses = useMemo(() => getCategoryBreakdown(currTxns, 'expense').slice(0, 5), [currTxns])
  const recent      = useMemo(() => [...state.transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 8), [state.transactions])
  const profitMargin = curr.income > 0 ? (curr.net / curr.income) * 100 : 0

  function handleSync() {
    setSyncLoading(true)
    setTimeout(() => {
      const newTxns: Transaction[] = [
        { id: uid(), type: 'income',  amount: 840, categoryId: 'cat-sales',    description: 'Telegram: Online store order #1247', date: new Date().toISOString(), source: 'telegram' },
        { id: uid(), type: 'expense', amount: 45,  categoryId: 'cat-software', description: 'Telegram: Notion subscription',       date: new Date().toISOString(), source: 'telegram' },
      ]
      dispatch({ type: 'TELEGRAM_SYNC', payload: newTxns })
      setSyncLoading(false)
      toast(`2 ${t('syncedFromTelegram')}`, 'success')
    }, 1400)
  }

  if (!state.settings.onboardingComplete && state.transactions.length === 0) {
    return <Onboarding onComplete={() => dispatch({ type: 'COMPLETE_ONBOARDING' })} />
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl animate-fade-up">
      {/* Header */}
      <div className="flex items-start justify-between mb-6 sm:mb-8 gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-black text-content-1 tracking-tight">{t('title')}</h1>
          <p className="text-xs text-content-3 mt-0.5">{getMonthLabel(currKey)}</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button onClick={handleSync} disabled={syncLoading}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-surface hover:bg-surface-raised border border-app-border text-content-3 hover:text-content-2 text-xs font-medium rounded-xl transition-all disabled:opacity-60">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={`w-3.5 h-3.5 flex-shrink-0 ${syncLoading ? 'animate-spin' : ''}`}>
              <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 0 0 4.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 0 1-15.357-2m15.357 2H15" />
            </svg>
            <span className="hidden sm:block">{syncLoading ? t('syncing') : t('syncTelegram')}</span>
          </button>
          <button onClick={() => setShowQuickAdd(!showQuickAdd)}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-bold rounded-xl transition-all shadow-lg shadow-indigo-500/20 hover:-translate-y-0.5">
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 flex-shrink-0">
              <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5z" />
            </svg>
            <span className="hidden sm:block">{t('quickAdd')}</span>
            <span className="sm:hidden">{t('add')}</span>
          </button>
        </div>
      </div>

      {/* Quick-add drawer */}
      {showQuickAdd && (
        <div className="mb-6 bg-surface border border-app-border rounded-2xl p-5 animate-slide-down">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-content-1">{t('logTransaction')}</h3>
            <button onClick={() => setShowQuickAdd(false)} className="text-content-4 hover:text-content-3 transition-colors">
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22z" />
              </svg>
            </button>
          </div>
          <QuickAdd onSuccess={() => { setShowQuickAdd(false); toast(t('logTransaction'), 'success') }} />
        </div>
      )}

      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <MetricCard
          label={t('totalIncome')} value={formatCurrency(curr.income, sym)}
          prev={prev.income} curr={curr.income} sparkValues={sparkIncome} color="#10b981"
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-emerald-500"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17" /><polyline points="16 7 22 7 22 13" /></svg>}
        />
        <MetricCard
          label={t('totalExpenses')} value={formatCurrency(curr.expenses, sym)}
          prev={prev.expenses} curr={curr.expenses} sparkValues={sparkExpenses} color="#ef4444"
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-red-500"><polyline points="22 17 13.5 8.5 8.5 13.5 2 7" /><polyline points="16 17 22 17 22 11" /></svg>}
        />
        <MetricCard
          label={t('netProfit')} value={`${curr.net >= 0 ? '+' : ''}${formatCurrency(curr.net, sym)}`}
          prev={prev.net} curr={curr.net} sparkValues={sparkNet} color="#6366f1"
          icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4 text-indigo-500"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>}
        />
      </div>

      {/* Profit margin strip */}
      <div className="mb-6 bg-surface border border-app-border rounded-2xl px-4 sm:px-5 py-4 flex flex-wrap items-center gap-4 sm:gap-6">
        <div className="flex-shrink-0">
          <p className="text-[10px] text-content-4 uppercase tracking-wider mb-0.5">{t('profitMargin')}</p>
          <p className={`text-2xl font-black ${profitMargin >= 20 ? 'text-emerald-500' : profitMargin >= 0 ? 'text-amber-500' : 'text-red-500'}`}>
            {profitMargin.toFixed(1)}%
          </p>
        </div>
        <div className="flex-1 min-w-[100px]">
          <div className="h-2 bg-app-border rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all duration-700 ${profitMargin >= 20 ? 'bg-emerald-500' : profitMargin >= 0 ? 'bg-amber-500' : 'bg-red-500'}`}
              style={{ width: `${Math.min(100, Math.max(0, profitMargin))}%` }} />
          </div>
        </div>
        <div className="flex gap-4 sm:gap-6 flex-wrap">
          {[
            { label: t('vsLastMonthIncome'),   val: pctChange(curr.income, prev.income),   pos: true  },
            { label: t('vsLastMonthExpenses'), val: pctChange(curr.expenses, prev.expenses), pos: false },
          ].map(item => (
            <div key={item.label}>
              <p className="text-[10px] text-content-4 mb-0.5">{item.label}</p>
              <p className={`text-sm font-bold ${item.pos ? (item.val >= 0 ? 'text-emerald-500' : 'text-red-500') : (item.val <= 0 ? 'text-emerald-500' : 'text-red-500')}`}>
                {item.val >= 0 ? '+' : ''}{item.val.toFixed(1)}%
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Middle row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">
        {/* Top expense categories */}
        <div className="lg:col-span-2 bg-surface border border-app-border rounded-2xl p-5">
          <h3 className="text-sm font-bold text-content-1 mb-4">{t('topExpenseCategories')}</h3>
          {topExpenses.length === 0 ? (
            <div className="py-8 text-center">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8 text-content-4 mx-auto mb-2">
                <path d="M9 19v-6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2zm0 0V9a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v10m-6 0a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2m0 0V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2z" />
              </svg>
              <p className="text-xs text-content-3">{t('noExpensesThisMonth')}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {topExpenses.map(item => {
                const cat = categories.find(c => c.id === item.categoryId)
                return (
                  <div key={item.categoryId}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <CategoryIcon icon={cat?.icon ?? 'grid'} color={cat?.color ?? '#6366f1'} size="xs" name={cat?.name} />
                        <span className="text-xs font-medium text-content-2">{cat?.name ?? tc('unknown')}</span>
                        <span className="text-[10px] text-content-4">{item.count} {t('txns')}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-content-1">{formatCurrency(item.total, sym)}</span>
                        <span className="text-[10px] text-content-3 w-8 text-right">{item.pct.toFixed(0)}%</span>
                      </div>
                    </div>
                    <div className="h-1.5 bg-app-border rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${item.pct}%`, backgroundColor: cat?.color ?? '#6366f1' }} />
                    </div>
                    {cat?.budget && item.total > cat.budget && (
                      <p className="text-[10px] text-amber-500 mt-1 flex items-center gap-1">
                        <svg viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3"><path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 10 5zm0 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" /></svg>
                        {formatCurrency(item.total - cat.budget, sym)} {t('overBudget')}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Financial goals */}
        <div className="bg-surface border border-app-border rounded-2xl p-5">
          <h3 className="text-sm font-bold text-content-1 mb-4">{t('financialGoals')}</h3>
          <div className="space-y-4">
            {state.goals.slice(0, 3).map(g => {
              const pct = Math.min(100, (g.currentAmount / g.targetAmount) * 100)
              return (
                <div key={g.id}>
                  <div className="flex items-center gap-2 mb-1.5">
                    <CategoryIcon icon={g.icon} color={g.color} size="xs" name={g.name} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-content-2 truncate">{g.name}</p>
                      <p className="text-[10px] text-content-4">{formatCurrency(g.currentAmount, sym)} / {formatCurrency(g.targetAmount, sym)}</p>
                    </div>
                    <span className="text-[10px] font-bold text-content-3">{pct.toFixed(0)}%</span>
                  </div>
                  <div className="h-1.5 bg-app-border rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: g.color }} />
                  </div>
                </div>
              )
            })}
            {state.goals.length === 0 && (
              <p className="text-xs text-content-3 text-center py-4">{t('noGoalsSet')}</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent transactions */}
      <div className="bg-surface border border-app-border rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-content-1">{t('recentTransactions')}</h3>
          <a href="/dashboard/transactions" className="text-xs text-indigo-500 hover:text-indigo-400 transition-colors font-medium">{tc('viewAll')}</a>
        </div>
        {recent.length === 0 ? (
          <div className="text-center py-10">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="w-8 h-8 text-content-4 mx-auto mb-3">
              <path d="M8 7h12M8 12h12M8 17h12M4 7h.01M4 12h.01M4 17h.01" />
            </svg>
            <p className="text-content-3 text-sm mb-4">{t('noTransactionsYet')}</p>
            <button onClick={() => setShowQuickAdd(true)} className="px-4 py-2 bg-indigo-500/15 text-indigo-500 border border-indigo-500/25 rounded-xl text-xs font-medium hover:bg-indigo-500/25 transition-colors">
              {t('logFirstTransaction')}
            </button>
          </div>
        ) : (
          <div className="space-y-1">
            {recent.map(tx => {
              const cat = categories.find(c => c.id === tx.categoryId)
              return (
                <div key={tx.id} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-surface-raised transition-colors">
                  <CategoryIcon icon={cat?.icon ?? 'grid'} color={cat?.color ?? '#6366f1'} size="sm" name={cat?.name} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-content-2 truncate font-medium">{tx.description}</p>
                    <div className="flex items-center gap-2">
                      <p className="text-[10px] text-content-4">{formatDateShort(tx.date)}</p>
                      {tx.source === 'telegram' && (
                        <span className="text-[9px] px-1 py-0.5 rounded bg-indigo-500/10 text-indigo-500 border border-indigo-500/15 font-medium">TG</span>
                      )}
                    </div>
                  </div>
                  <span className={`text-sm font-bold tabular-nums ${tx.type === 'income' ? 'text-emerald-500' : 'text-red-500'}`}>
                    {tx.type === 'income' ? '+' : '−'}{formatCurrency(tx.amount, sym)}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
