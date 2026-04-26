'use client'

import { useMemo, useState } from 'react'
import { useDashboard, useCategories } from '../_lib/store'
import QuickAdd from './_components/QuickAdd'
import {
  formatCurrency, formatDateShort, pctChange,
  getCurrentMonthKey, getPreviousMonthKey, getMonthLabel,
  getTransactionsForMonth, computeMonthlyMetrics,
  getLast6Months, getCategoryBreakdown,
} from '../_lib/utils'
import { useToast } from './_components/Toast'
import { uid } from '../_lib/utils'
import { Transaction } from '../_lib/types'

// ─── Mini bar chart ───────────────────────────────────────────────────────────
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

// ─── Metric card ──────────────────────────────────────────────────────────────
function MetricCard({
  label, value, prev, curr, sparkValues, color, icon,
}: {
  label: string; value: string; prev: number; curr: number;
  sparkValues: number[]; color: string; icon: React.ReactNode;
}) {
  const pct = pctChange(curr, prev)
  const up  = pct >= 0
  return (
    <div className="bg-[#0e0e18] border border-[#1a1a2a] rounded-2xl p-5 hover:border-[#2a2a3a] transition-colors group">
      <div className="flex items-start justify-between mb-4">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-base" style={{ background: `${color}18` }}>
          {icon}
        </div>
        {prev > 0 && (
          <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg ${
            up ? 'bg-emerald-500/12 text-emerald-400' : 'bg-red-500/12 text-red-400'
          }`}>
            {up ? '↑' : '↓'}{Math.abs(pct).toFixed(1)}%
          </span>
        )}
      </div>
      <p className="text-2xl font-black text-white tracking-tight mb-1">{value}</p>
      <p className="text-xs text-slate-600 mb-3">{label}</p>
      <SparkBar values={sparkValues} color={color} />
    </div>
  )
}

// ─── Onboarding empty state ───────────────────────────────────────────────────
function Onboarding({ onComplete }: { onComplete: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] p-8 text-center animate-fade-up">
      <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500/20 to-violet-600/20 border border-indigo-500/20 flex items-center justify-center text-4xl mb-6 shadow-xl shadow-indigo-500/10">
        💰
      </div>
      <h1 className="text-2xl font-black text-white mb-3">Welcome to FinTrack</h1>
      <p className="text-slate-500 text-sm max-w-sm mb-8 leading-relaxed">
        Your business finance dashboard. Track every transaction, understand your cash flow, and make data-driven decisions — all in one place.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 w-full max-w-lg text-left">
        {[
          { icon: '📊', title: 'Real-time metrics', desc: 'Income, expenses, and net at a glance' },
          { icon: '🤖', title: 'Telegram sync', desc: 'Log transactions from your bot, auto-synced' },
          { icon: '🧠', title: 'Smart Insights', desc: 'AI spots anomalies and saves opportunities' },
        ].map(f => (
          <div key={f.title} className="bg-[#0e0e18] border border-[#1a1a2a] rounded-2xl p-4">
            <div className="text-2xl mb-2">{f.icon}</div>
            <p className="text-sm font-semibold text-white mb-1">{f.title}</p>
            <p className="text-xs text-slate-600 leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>
      <button onClick={onComplete}
        className="px-8 py-3.5 bg-indigo-500 hover:bg-indigo-400 text-white font-bold rounded-2xl text-sm transition-all shadow-xl shadow-indigo-500/25 hover:shadow-indigo-400/30 hover:-translate-y-0.5">
        Get Started →
      </button>
    </div>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function OverviewPage() {
  const { state, dispatch } = useDashboard()
  const categories = useCategories()
  const toast = useToast()
  const sym = state.settings.currencySymbol
  const [showQuickAdd, setShowQuickAdd] = useState(false)
  const [syncLoading, setSyncLoading] = useState(false)

  const months6 = useMemo(() => getLast6Months(), [])
  const currKey  = getCurrentMonthKey()
  const prevKey  = getPreviousMonthKey()

  const currTxns = useMemo(() => getTransactionsForMonth(state.transactions, currKey), [state.transactions, currKey])
  const prevTxns = useMemo(() => getTransactionsForMonth(state.transactions, prevKey), [state.transactions, prevKey])
  const curr     = useMemo(() => computeMonthlyMetrics(currTxns), [currTxns])
  const prev     = useMemo(() => computeMonthlyMetrics(prevTxns), [prevTxns])

  const sparkIncome   = useMemo(() => months6.map(k => getTransactionsForMonth(state.transactions, k).filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)), [state.transactions, months6])
  const sparkExpenses = useMemo(() => months6.map(k => getTransactionsForMonth(state.transactions, k).filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)), [state.transactions, months6])
  const sparkNet      = useMemo(() => months6.map((_, i) => Math.max(0, sparkIncome[i] - sparkExpenses[i])), [sparkIncome, sparkExpenses])

  const topExpenses = useMemo(() => getCategoryBreakdown(currTxns, 'expense').slice(0, 5), [currTxns])
  const recent      = useMemo(() => [...state.transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 8), [state.transactions])

  const profitMargin = curr.income > 0 ? (curr.net / curr.income) * 100 : 0

  // Goals progress
  const goals = state.goals

  function handleSync() {
    setSyncLoading(true)
    setTimeout(() => {
      const newTxns: Transaction[] = [
        { id: uid(), type: 'income', amount: 840, categoryId: 'cat-sales', description: 'Telegram: Online store order #1247', date: new Date().toISOString(), source: 'telegram' },
        { id: uid(), type: 'expense', amount: 45, categoryId: 'cat-software', description: 'Telegram: Notion subscription', date: new Date().toISOString(), source: 'telegram' },
      ]
      dispatch({ type: 'TELEGRAM_SYNC', payload: newTxns })
      setSyncLoading(false)
      toast('2 new transactions synced from Telegram', 'success')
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
          <h1 className="text-lg sm:text-xl font-black text-white tracking-tight">Overview</h1>
          <p className="text-xs text-slate-600 mt-0.5">{getMonthLabel(currKey)}</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Icon-only on mobile, full label on sm+ */}
          <button onClick={handleSync} disabled={syncLoading}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-[#0e0e18] hover:bg-[#1a1a2a] border border-[#1a1a2a] text-slate-400 hover:text-slate-200 text-xs font-medium rounded-xl transition-all disabled:opacity-60">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={`w-3.5 h-3.5 flex-shrink-0 ${syncLoading ? 'animate-spin' : ''}`}>
              <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 0 0 4.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 0 1-15.357-2m15.357 2H15" strokeLinecap="round" />
            </svg>
            <span className="hidden sm:block">{syncLoading ? 'Syncing…' : 'Sync Telegram'}</span>
          </button>
          <button onClick={() => setShowQuickAdd(!showQuickAdd)}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-bold rounded-xl transition-all shadow-lg shadow-indigo-500/20 hover:-translate-y-0.5">
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 flex-shrink-0"><path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5z" /></svg>
            <span className="hidden sm:block">Quick Add</span>
            <span className="sm:hidden">Add</span>
          </button>
        </div>
      </div>

      {/* Quick-add drawer */}
      {showQuickAdd && (
        <div className="mb-6 bg-[#0e0e18] border border-[#1a1a2a] rounded-2xl p-5 animate-slide-down">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white">Log a Transaction</h3>
            <button onClick={() => setShowQuickAdd(false)} className="text-slate-600 hover:text-slate-400 transition-colors">
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4"><path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22z" /></svg>
            </button>
          </div>
          <QuickAdd onSuccess={() => { setShowQuickAdd(false); toast('Transaction logged', 'success') }} />
        </div>
      )}

      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <MetricCard label="Total Income" value={formatCurrency(curr.income, sym)} prev={prev.income} curr={curr.income} sparkValues={sparkIncome} color="#10b981"
          icon={<span className="text-emerald-400 text-base">↑</span>} />
        <MetricCard label="Total Expenses" value={formatCurrency(curr.expenses, sym)} prev={prev.expenses} curr={curr.expenses} sparkValues={sparkExpenses} color="#ef4444"
          icon={<span className="text-red-400 text-base">↓</span>} />
        <MetricCard label="Net Profit" value={`${curr.net >= 0 ? '+' : ''}${formatCurrency(curr.net, sym)}`} prev={prev.net} curr={curr.net} sparkValues={sparkNet} color="#6366f1"
          icon={<span className="text-indigo-400 text-base">≈</span>} />
      </div>

      {/* Profit margin strip */}
      <div className="mb-6 bg-[#0e0e18] border border-[#1a1a2a] rounded-2xl px-4 sm:px-5 py-4 flex flex-wrap items-center gap-4 sm:gap-6">
        <div className="flex-shrink-0">
          <p className="text-[10px] text-slate-600 uppercase tracking-wider mb-0.5">Profit Margin</p>
          <p className={`text-2xl font-black ${profitMargin >= 20 ? 'text-emerald-400' : profitMargin >= 0 ? 'text-amber-400' : 'text-red-400'}`}>
            {profitMargin.toFixed(1)}%
          </p>
        </div>
        <div className="flex-1 min-w-[100px]">
          <div className="h-2 bg-[#1a1a2a] rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all duration-700 ${profitMargin >= 20 ? 'bg-emerald-500' : profitMargin >= 0 ? 'bg-amber-500' : 'bg-red-500'}`}
              style={{ width: `${Math.min(100, Math.max(0, profitMargin))}%` }} />
          </div>
        </div>
        <div className="flex gap-4 sm:gap-6 flex-wrap">
          {[
            { label: 'vs last month income',   val: pctChange(curr.income, prev.income),   pos: true  },
            { label: 'vs last month expenses', val: pctChange(curr.expenses, prev.expenses), pos: false },
          ].map(item => (
            <div key={item.label}>
              <p className="text-[10px] text-slate-600 mb-0.5">{item.label}</p>
              <p className={`text-sm font-bold ${
                item.pos
                  ? item.val >= 0 ? 'text-emerald-400' : 'text-red-400'
                  : item.val <= 0 ? 'text-emerald-400' : 'text-red-400'
              }`}>
                {item.val >= 0 ? '+' : ''}{item.val.toFixed(1)}%
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Middle row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-5">

        {/* Top expense categories */}
        <div className="lg:col-span-2 bg-[#0e0e18] border border-[#1a1a2a] rounded-2xl p-5">
          <h3 className="text-sm font-bold text-white mb-4">Top Expense Categories</h3>
          {topExpenses.length === 0 ? (
            <p className="text-xs text-slate-600 py-8 text-center">No expenses this month</p>
          ) : (
            <div className="space-y-3">
              {topExpenses.map(item => {
                const cat = categories.find(c => c.id === item.categoryId)
                return (
                  <div key={item.categoryId}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm">{cat?.icon ?? '📦'}</span>
                        <span className="text-xs font-medium text-slate-300">{cat?.name ?? 'Unknown'}</span>
                        <span className="text-[10px] text-slate-700">{item.count} txns</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-white">{formatCurrency(item.total, sym)}</span>
                        <span className="text-[10px] text-slate-600 w-8 text-right">{item.pct.toFixed(0)}%</span>
                      </div>
                    </div>
                    <div className="h-1.5 bg-[#1a1a2a] rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${item.pct}%`, backgroundColor: cat?.color ?? '#6366f1' }} />
                    </div>
                    {cat?.budget && item.total > cat.budget && (
                      <p className="text-[10px] text-amber-400 mt-1">
                        ⚠ {formatCurrency(item.total - cat.budget, sym)} over budget
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Goals */}
        <div className="bg-[#0e0e18] border border-[#1a1a2a] rounded-2xl p-5">
          <h3 className="text-sm font-bold text-white mb-4">Financial Goals</h3>
          <div className="space-y-4">
            {goals.slice(0, 3).map(g => {
              const pct = Math.min(100, (g.currentAmount / g.targetAmount) * 100)
              return (
                <div key={g.id}>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-base">{g.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-300 truncate">{g.name}</p>
                      <p className="text-[10px] text-slate-600">
                        {formatCurrency(g.currentAmount, sym)} / {formatCurrency(g.targetAmount, sym)}
                      </p>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400">{pct.toFixed(0)}%</span>
                  </div>
                  <div className="h-1.5 bg-[#1a1a2a] rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, backgroundColor: g.color }} />
                  </div>
                </div>
              )
            })}
            {goals.length === 0 && <p className="text-xs text-slate-600 text-center py-4">No goals set</p>}
          </div>
        </div>
      </div>

      {/* Recent transactions */}
      <div className="bg-[#0e0e18] border border-[#1a1a2a] rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-white">Recent Transactions</h3>
          <a href="/dashboard/transactions" className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors font-medium">
            View all →
          </a>
        </div>
        {recent.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-slate-600 text-sm mb-4">No transactions yet.</p>
            <button onClick={() => setShowQuickAdd(true)}
              className="px-4 py-2 bg-indigo-500/15 text-indigo-400 border border-indigo-500/25 rounded-xl text-xs font-medium hover:bg-indigo-500/25 transition-colors">
              + Log your first transaction
            </button>
          </div>
        ) : (
          <div className="space-y-1">
            {recent.map(t => {
              const cat = categories.find(c => c.id === t.categoryId)
              return (
                <div key={t.id} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/[0.03] transition-colors group">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-sm"
                    style={{ backgroundColor: `${cat?.color ?? '#6366f1'}18` }}>
                    {cat?.icon ?? '📦'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-300 truncate font-medium">{t.description}</p>
                    <div className="flex items-center gap-2">
                      <p className="text-[10px] text-slate-700">{formatDateShort(t.date)}</p>
                      {t.source === 'telegram' && (
                        <span className="text-[9px] px-1 py-0.5 rounded bg-indigo-500/10 text-indigo-500 border border-indigo-500/15">TG</span>
                      )}
                    </div>
                  </div>
                  <span className={`text-sm font-bold tabular-nums ${t.type === 'income' ? 'text-emerald-400' : 'text-red-400'}`}>
                    {t.type === 'income' ? '+' : '−'}{formatCurrency(t.amount, sym)}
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
