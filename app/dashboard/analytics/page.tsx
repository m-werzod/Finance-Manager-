'use client'

import { useMemo, useState } from 'react'
import { useDashboard, useCategories } from '../../_lib/store'
import {
  formatCurrency, formatCurrency as fc,
  getLast12Months, getLast6Months, getMonthLabel,
  getTransactionsForMonth, computeMonthlyMetrics,
  getCategoryBreakdown,
} from '../../_lib/utils'

// ─── Bar chart (monthly income vs expenses) ───────────────────────────────────
function BarChart({ months, transactions, sym }: {
  months: string[]
  transactions: ReturnType<typeof useDashboard>['state']['transactions']
  sym: string
}) {
  const [hovered, setHovered] = useState<number | null>(null)
  const data = useMemo(() => months.map(k => {
    const txns = getTransactionsForMonth(transactions, k)
    const m = computeMonthlyMetrics(txns)
    return { key: k, label: getMonthLabel(k).split(' ')[0], income: m.income, expenses: m.expenses, net: m.net }
  }), [months, transactions])

  const maxVal = Math.max(...data.flatMap(d => [d.income, d.expenses]), 1)

  return (
    <div className="relative">
      {/* Y-axis labels */}
      <div className="flex">
        <div className="w-14 flex flex-col justify-between text-right pr-2 text-[10px] text-slate-700 h-48 pointer-events-none select-none">
          {[1, 0.75, 0.5, 0.25, 0].map(f => (
            <span key={f}>{fc(maxVal * f, sym)}</span>
          ))}
        </div>
        {/* Bars */}
        <div className="flex-1 relative">
          {/* Grid lines */}
          <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
            {[0,1,2,3,4].map(i => <div key={i} className="border-t border-[#1a1a2a]" />)}
          </div>
          <div className="flex items-end gap-1.5 h-48 relative z-10">
            {data.map((d, i) => (
              <div key={d.key} className="flex-1 flex items-end gap-0.5 group cursor-pointer"
                onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)}>
                {/* Income bar */}
                <div className="flex-1 rounded-t-sm transition-all duration-300"
                  style={{ height: `${Math.max(2, (d.income / maxVal) * 100)}%`, background: hovered === i ? '#10b981' : '#10b98155', }}/>
                {/* Expense bar */}
                <div className="flex-1 rounded-t-sm transition-all duration-300"
                  style={{ height: `${Math.max(2, (d.expenses / maxVal) * 100)}%`, background: hovered === i ? '#ef4444' : '#ef444455' }}/>
                {/* Tooltip */}
                {hovered === i && (
                  <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-20 bg-[#1a1a2a] border border-[#2a2a3a] rounded-xl px-3 py-2 text-[10px] whitespace-nowrap shadow-xl pointer-events-none">
                    <p className="font-bold text-white mb-1">{getMonthLabel(d.key)}</p>
                    <p className="text-emerald-400">↑ {formatCurrency(d.income, sym)}</p>
                    <p className="text-red-400">↓ {formatCurrency(d.expenses, sym)}</p>
                    <p className={`font-semibold border-t border-[#2a2a3a] mt-1 pt-1 ${d.net >= 0 ? 'text-indigo-400' : 'text-red-400'}`}>
                      Net {d.net >= 0 ? '+' : ''}{formatCurrency(d.net, sym)}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* X-axis */}
      <div className="flex ml-14 mt-1.5 gap-1.5">
        {data.map(d => (
          <div key={d.key} className="flex-1 text-center text-[9px] text-slate-700 truncate">{d.label}</div>
        ))}
      </div>
      {/* Legend */}
      <div className="flex items-center gap-4 mt-3 ml-14">
        <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /><span className="text-[10px] text-slate-600">Income</span></div>
        <div className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 rounded-sm bg-red-500" /><span className="text-[10px] text-slate-600">Expenses</span></div>
      </div>
    </div>
  )
}

// ─── Area / line chart (net trend) ───────────────────────────────────────────
function LineChart({ months, transactions, sym }: {
  months: string[]
  transactions: ReturnType<typeof useDashboard>['state']['transactions']
  sym: string
}) {
  const [hovered, setHovered] = useState<number | null>(null)
  const data = useMemo(() => months.map(k => {
    const txns = getTransactionsForMonth(transactions, k)
    const m = computeMonthlyMetrics(txns)
    return { key: k, label: getMonthLabel(k).split(' ')[0], net: m.net }
  }), [months, transactions])

  const W = 520, H = 160, PAD = 16
  const minV = Math.min(...data.map(d => d.net))
  const maxV = Math.max(...data.map(d => d.net), 1)
  const range = maxV - minV || 1

  function x(i: number) { return PAD + (i / (data.length - 1)) * (W - PAD * 2) }
  function y(v: number) { return H - PAD - ((v - minV) / range) * (H - PAD * 2) }

  const pts = data.map((d, i) => `${x(i)},${y(d.net)}`).join(' ')
  const area = `M${x(0)},${H} L${x(0)},${y(data[0].net)} ${data.map((d, i) => `L${x(i)},${y(d.net)}`).join(' ')} L${x(data.length - 1)},${H} Z`

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-40" preserveAspectRatio="none">
        <defs>
          <linearGradient id="netGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3"/>
            <stop offset="100%" stopColor="#6366f1" stopOpacity="0"/>
          </linearGradient>
        </defs>
        {/* Zero line */}
        {minV < 0 && <line x1={PAD} y1={y(0)} x2={W - PAD} y2={y(0)} stroke="#2a2a3a" strokeWidth="1" strokeDasharray="4,4"/>}
        {/* Area fill */}
        <path d={area} fill="url(#netGrad)" />
        {/* Line */}
        <polyline points={pts} fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        {/* Dots */}
        {data.map((d, i) => (
          <g key={d.key}>
            <circle cx={x(i)} cy={y(d.net)} r="4" fill="#090912" stroke="#6366f1" strokeWidth="2"
              onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)}
              className="cursor-pointer" />
            {hovered === i && (
              <g>
                <rect x={x(i) - 40} y={y(d.net) - 36} width="80" height="26" rx="6" fill="#1a1a2a" stroke="#2a2a3a"/>
                <text x={x(i)} y={y(d.net) - 27} textAnchor="middle" fill="#e2e8f0" fontSize="9" fontWeight="600">{d.label}</text>
                <text x={x(i)} y={y(d.net) - 16} textAnchor="middle" fill={d.net >= 0 ? '#6366f1' : '#ef4444'} fontSize="9">
                  {d.net >= 0 ? '+' : ''}{formatCurrency(d.net, sym)}
                </text>
              </g>
            )}
          </g>
        ))}
      </svg>
      {/* X labels */}
      <div className="flex mt-1">
        {data.map(d => <div key={d.key} className="flex-1 text-center text-[9px] text-slate-700">{d.label}</div>)}
      </div>
    </div>
  )
}

// ─── Donut chart ──────────────────────────────────────────────────────────────
function DonutChart({ slices }: { slices: { label: string; value: number; color: string; pct: number }[] }) {
  const [hovered, setHovered] = useState<number | null>(null)
  const R = 60, CX = 80, CY = 80, STROKE = 18

  function polarToXY(angle: number, r: number) {
    const rad = ((angle - 90) * Math.PI) / 180
    return { x: CX + r * Math.cos(rad), y: CY + r * Math.sin(rad) }
  }

  function describeArc(startDeg: number, endDeg: number) {
    if (endDeg - startDeg >= 360) endDeg = startDeg + 359.99
    const s = polarToXY(startDeg, R)
    const e = polarToXY(endDeg, R)
    const large = endDeg - startDeg > 180 ? 1 : 0
    return `M ${s.x} ${s.y} A ${R} ${R} 0 ${large} 1 ${e.x} ${e.y}`
  }

  let cumDeg = 0
  const arcs = slices.map((s, i) => {
    const deg = (s.pct / 100) * 360
    const path = describeArc(cumDeg, cumDeg + deg)
    const mid = cumDeg + deg / 2
    const lbl = polarToXY(mid, R + 12)
    cumDeg += deg
    return { ...s, path, lbl, idx: i }
  })

  return (
    <div className="flex items-center gap-6">
      <svg viewBox="0 0 160 160" className="w-40 h-40 flex-shrink-0">
        {arcs.map(a => (
          <path key={a.idx} d={a.path} fill="none"
            stroke={a.color} strokeWidth={hovered === a.idx ? STROKE + 3 : STROKE}
            strokeLinecap="round" opacity={hovered !== null && hovered !== a.idx ? 0.35 : 1}
            className="cursor-pointer transition-all duration-150"
            onMouseEnter={() => setHovered(a.idx)} onMouseLeave={() => setHovered(null)} />
        ))}
        {hovered !== null ? (
          <>
            <text x={CX} y={CY - 6} textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="800">{slices[hovered].pct.toFixed(1)}%</text>
            <text x={CX} y={CY + 9} textAnchor="middle" fill="#64748b" fontSize="8">{slices[hovered].label}</text>
          </>
        ) : (
          <>
            <text x={CX} y={CY - 4} textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="700">Breakdown</text>
            <text x={CX} y={CY + 9} textAnchor="middle" fill="#475569" fontSize="8">hover a slice</text>
          </>
        )}
      </svg>
      <div className="flex-1 space-y-2 min-w-0">
        {slices.slice(0, 6).map((s, i) => (
          <div key={i} className="flex items-center gap-2 cursor-pointer group"
            onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)}>
            <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: s.color }} />
            <span className="text-[11px] text-slate-500 group-hover:text-slate-300 transition-colors truncate flex-1">{s.label}</span>
            <span className="text-[10px] font-semibold text-slate-400 tabular-nums">{s.pct.toFixed(1)}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function AnalyticsPage() {
  const { state } = useDashboard()
  const categories = useCategories()
  const sym = state.settings.currencySymbol
  const [period, setPeriod] = useState<6 | 12>(6)
  const [view, setView] = useState<'income' | 'expense'>('expense')

  const months = useMemo(() => period === 6 ? getLast6Months() : getLast12Months(), [period])

  // Aggregate all transactions in range
  const allTxns = useMemo(() =>
    months.flatMap(k => getTransactionsForMonth(state.transactions, k)),
    [state.transactions, months]
  )

  const totals = useMemo(() => computeMonthlyMetrics(allTxns), [allTxns])

  const breakdown = useMemo(() => getCategoryBreakdown(allTxns, view), [allTxns, view])

  const donutSlices = useMemo(() => breakdown.slice(0, 7).map(b => {
    const cat = categories.find(c => c.id === b.categoryId)
    return { label: cat?.name ?? 'Unknown', value: b.total, color: cat?.color ?? '#6366f1', pct: b.pct }
  }), [breakdown, categories])

  // Monthly averages
  const avgIncome   = totals.income / months.length
  const avgExpenses = totals.expenses / months.length
  const bestMonth   = useMemo(() => {
    let best = { key: '', net: -Infinity }
    months.forEach(k => {
      const m = computeMonthlyMetrics(getTransactionsForMonth(state.transactions, k))
      if (m.net > best.net) best = { key: k, net: m.net }
    })
    return best
  }, [months, state.transactions])

  const worstMonth = useMemo(() => {
    let worst = { key: '', net: Infinity }
    months.forEach(k => {
      const m = computeMonthlyMetrics(getTransactionsForMonth(state.transactions, k))
      if (m.net < worst.net) worst = { key: k, net: m.net }
    })
    return worst
  }, [months, state.transactions])

  // Cash runway
  const last3 = getLast6Months().slice(3)
  const avgMonthlyExpenses = useMemo(() => {
    const total = last3.flatMap(k => getTransactionsForMonth(state.transactions, k))
      .filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
    return total / 3
  }, [state.transactions, last3])

  const cashBalance = totals.net
  const runway = avgMonthlyExpenses > 0 ? (cashBalance / avgMonthlyExpenses).toFixed(1) : '∞'

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl animate-fade-up">

      {/* Header */}
      <div className="flex items-start justify-between mb-6 sm:mb-8 gap-3">
        <div>
          <h1 className="text-xl font-black text-white">Analytics</h1>
          <p className="text-xs text-slate-600 mt-0.5">Financial performance overview</p>
        </div>
        {/* Period selector */}
        <div className="flex rounded-xl bg-[#0e0e18] border border-[#1a1a2a] p-1 gap-1">
          {([6, 12] as const).map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${period === p ? 'bg-indigo-500/20 text-indigo-400' : 'text-slate-600 hover:text-slate-400'}`}>
              {p}M
            </button>
          ))}
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: `${period}M Income`,   val: totals.income,   color: 'text-emerald-400', bg: 'bg-emerald-500/8 border-emerald-500/15'  },
          { label: `${period}M Expenses`, val: totals.expenses, color: 'text-red-400',     bg: 'bg-red-500/8 border-red-500/15'          },
          { label: 'Avg Monthly Income',  val: avgIncome,       color: 'text-sky-400',     bg: 'bg-sky-500/8 border-sky-500/15'           },
          { label: 'Avg Monthly Expense', val: avgExpenses,     color: 'text-orange-400',  bg: 'bg-orange-500/8 border-orange-500/15'     },
        ].map(k => (
          <div key={k.label} className={`rounded-2xl border px-4 py-4 ${k.bg}`}>
            <p className="text-[10px] text-slate-600 mb-1">{k.label}</p>
            <p className={`text-lg font-black ${k.color}`}>{formatCurrency(k.val, sym)}</p>
          </div>
        ))}
      </div>

      {/* Insights strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 mb-6">
        <div className="bg-[#0e0e18] border border-[#1a1a2a] rounded-2xl px-4 py-3 flex items-center gap-3">
          <span className="text-2xl">🏆</span>
          <div>
            <p className="text-[10px] text-slate-600">Best Month</p>
            <p className="text-sm font-bold text-white">{bestMonth.key ? getMonthLabel(bestMonth.key).split(' ')[0] : '—'}</p>
            <p className="text-[10px] text-emerald-400 font-semibold">+{formatCurrency(bestMonth.net, sym)}</p>
          </div>
        </div>
        <div className="bg-[#0e0e18] border border-[#1a1a2a] rounded-2xl px-4 py-3 flex items-center gap-3">
          <span className="text-2xl">📉</span>
          <div>
            <p className="text-[10px] text-slate-600">Weakest Month</p>
            <p className="text-sm font-bold text-white">{worstMonth.key ? getMonthLabel(worstMonth.key).split(' ')[0] : '—'}</p>
            <p className={`text-[10px] font-semibold ${worstMonth.net >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {worstMonth.net >= 0 ? '+' : ''}{formatCurrency(worstMonth.net, sym)}
            </p>
          </div>
        </div>
        <div className="bg-[#0e0e18] border border-[#1a1a2a] rounded-2xl px-4 py-3 flex items-center gap-3">
          <span className="text-2xl">🛣</span>
          <div>
            <p className="text-[10px] text-slate-600">Cash Runway</p>
            <p className="text-sm font-bold text-white">{runway} months</p>
            <p className="text-[10px] text-slate-600">at current burn rate</p>
          </div>
        </div>
      </div>

      {/* Main charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        {/* Bar chart */}
        <div className="bg-[#0e0e18] border border-[#1a1a2a] rounded-2xl p-5">
          <h3 className="text-sm font-bold text-white mb-5">Income vs Expenses</h3>
          <BarChart months={months} transactions={state.transactions} sym={sym} />
        </div>

        {/* Net trend */}
        <div className="bg-[#0e0e18] border border-[#1a1a2a] rounded-2xl p-5">
          <h3 className="text-sm font-bold text-white mb-1">Net Profit Trend</h3>
          <p className="text-xs text-slate-600 mb-4">Monthly net across {period} months</p>
          <LineChart months={months} transactions={state.transactions} sym={sym} />
        </div>
      </div>

      {/* Donut + table row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        {/* Donut */}
        <div className="bg-[#0e0e18] border border-[#1a1a2a] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white">Category Breakdown</h3>
            <div className="flex rounded-xl bg-[#090912] border border-[#1a1a2a] p-0.5">
              {(['expense', 'income'] as const).map(v => (
                <button key={v} onClick={() => setView(v)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold capitalize transition-all ${view === v ? 'bg-indigo-500/20 text-indigo-400' : 'text-slate-600 hover:text-slate-400'}`}>{v}</button>
              ))}
            </div>
          </div>
          {donutSlices.length > 0
            ? <DonutChart slices={donutSlices} />
            : <p className="text-xs text-slate-600 py-8 text-center">No {view} data for this period</p>
          }
        </div>

        {/* Category table */}
        <div className="bg-[#0e0e18] border border-[#1a1a2a] rounded-2xl p-5">
          <h3 className="text-sm font-bold text-white mb-4">
            Top {view === 'expense' ? 'Expense' : 'Income'} Categories
          </h3>
          {breakdown.length === 0 ? (
            <p className="text-xs text-slate-600 py-8 text-center">No data</p>
          ) : (
            <div className="space-y-3">
              {breakdown.slice(0, 8).map((b, i) => {
                const cat = categories.find(c => c.id === b.categoryId)
                return (
                  <div key={b.categoryId}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-slate-700 w-4">#{i + 1}</span>
                        <span className="text-sm">{cat?.icon ?? '📦'}</span>
                        <span className="text-xs font-medium text-slate-300">{cat?.name ?? 'Unknown'}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-white tabular-nums">{formatCurrency(b.total, sym)}</span>
                        <span className="text-[10px] text-slate-600 w-9 text-right tabular-nums">{b.pct.toFixed(1)}%</span>
                      </div>
                    </div>
                    <div className="h-1 bg-[#1a1a2a] rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${b.pct}%`, backgroundColor: cat?.color ?? '#6366f1' }} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Monthly detail table */}
      <div className="bg-[#0e0e18] border border-[#1a1a2a] rounded-2xl overflow-hidden">
        <div className="px-4 sm:px-5 py-4 border-b border-[#1a1a2a]">
          <h3 className="text-sm font-bold text-white">Monthly Breakdown</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs min-w-[520px]">
            <thead>
              <tr className="border-b border-[#1a1a2a] bg-[#090912]">
                {['Month', 'Income', 'Expenses', 'Net', 'Margin', 'Txns'].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-[10px] font-semibold text-slate-600 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...months].reverse().map((k, i) => {
                const txns = getTransactionsForMonth(state.transactions, k)
                const m = computeMonthlyMetrics(txns)
                const margin = m.income > 0 ? (m.net / m.income) * 100 : 0
                return (
                  <tr key={k} className={`border-b border-[#1a1a2a]/40 hover:bg-white/[0.02] transition-colors ${i === 0 ? 'bg-indigo-500/[0.04]' : ''}`}>
                    <td className="px-5 py-3 font-medium text-slate-300">
                      {getMonthLabel(k)}
                      {i === 0 && <span className="ml-1.5 text-[9px] px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-400 border border-indigo-500/20">Current</span>}
                    </td>
                    <td className="px-5 py-3 text-emerald-400 font-semibold tabular-nums">{formatCurrency(m.income, sym)}</td>
                    <td className="px-5 py-3 text-red-400 font-semibold tabular-nums">{formatCurrency(m.expenses, sym)}</td>
                    <td className={`px-5 py-3 font-bold tabular-nums ${m.net >= 0 ? 'text-indigo-400' : 'text-red-400'}`}>
                      {m.net >= 0 ? '+' : ''}{formatCurrency(m.net, sym)}
                    </td>
                    <td className="px-5 py-3">
                      <span className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                        margin >= 20 ? 'bg-emerald-500/12 text-emerald-400' :
                        margin >= 0  ? 'bg-amber-500/12 text-amber-400'    :
                                       'bg-red-500/12 text-red-400'
                      }`}>{margin.toFixed(1)}%</span>
                    </td>
                    <td className="px-5 py-3 text-slate-600 tabular-nums">{txns.length}</td>
                  </tr>
                )
              })}
            </tbody>
            <tfoot className="border-t border-[#1a1a2a] bg-[#090912]">
              <tr>
                <td className="px-5 py-3 text-[10px] font-bold text-slate-500 uppercase">Total {period}M</td>
                <td className="px-5 py-3 font-black text-emerald-400 tabular-nums">{formatCurrency(totals.income, sym)}</td>
                <td className="px-5 py-3 font-black text-red-400 tabular-nums">{formatCurrency(totals.expenses, sym)}</td>
                <td className={`px-5 py-3 font-black tabular-nums ${totals.net >= 0 ? 'text-indigo-400' : 'text-red-400'}`}>
                  {totals.net >= 0 ? '+' : ''}{formatCurrency(totals.net, sym)}
                </td>
                <td className="px-5 py-3" colSpan={2} />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  )
}
