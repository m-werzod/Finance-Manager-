'use client'

import { useMemo, useState, useRef } from 'react'
import { useDashboard, useCategories } from '../../_lib/store'
import { formatCurrency, formatDate, downloadCSV } from '../../_lib/utils'
import { Transaction } from '../../_lib/types'
import { useToast } from '../_components/Toast'
import QuickAdd from '../_components/QuickAdd'
import { uid } from '../../_lib/utils'

type SortKey = 'date' | 'amount' | 'description'
type SortDir = 'asc' | 'desc'

export default function TransactionsPage() {
  const { state, dispatch } = useDashboard()
  const categories = useCategories()
  const toast = useToast()

  // ── Filters ──────────────────────────────────────────────────────────────
  const [search, setSearch]       = useState('')
  const [typeFilter, setType]     = useState<'all' | 'income' | 'expense'>('all')
  const [catFilter, setCat]       = useState('all')
  const [dateFrom, setDateFrom]   = useState('')
  const [dateTo, setDateTo]       = useState('')
  const [sortKey, setSortKey]     = useState<SortKey>('date')
  const [sortDir, setSortDir]     = useState<SortDir>('desc')
  const [page, setPage]           = useState(1)
  const PER_PAGE = 20

  // ── Inline edit ──────────────────────────────────────────────────────────
  const [editId, setEditId]       = useState<string | null>(null)
  const [editData, setEditData]   = useState<Partial<Transaction>>({})
  const [deleteId, setDeleteId]   = useState<string | null>(null)
  const [showAdd, setShowAdd]     = useState(false)

  const filtered = useMemo(() => {
    let list = [...state.transactions]
    if (search)     list = list.filter(t => t.description.toLowerCase().includes(search.toLowerCase()))
    if (typeFilter !== 'all') list = list.filter(t => t.type === typeFilter)
    if (catFilter !== 'all') list = list.filter(t => t.categoryId === catFilter)
    if (dateFrom)   list = list.filter(t => t.date >= dateFrom)
    if (dateTo)     list = list.filter(t => t.date <= dateTo + 'T23:59:59')

    list.sort((a, b) => {
      let cmp = 0
      if (sortKey === 'date')        cmp = new Date(a.date).getTime() - new Date(b.date).getTime()
      else if (sortKey === 'amount') cmp = a.amount - b.amount
      else                           cmp = a.description.localeCompare(b.description)
      return sortDir === 'asc' ? cmp : -cmp
    })
    return list
  }, [state.transactions, search, typeFilter, catFilter, dateFrom, dateTo, sortKey, sortDir])

  const totalPages = Math.ceil(filtered.length / PER_PAGE)
  const paginated  = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  const totalIncome   = filtered.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0)
  const totalExpenses = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
  const sym = state.settings.currencySymbol

  function sort(key: SortKey) {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('desc') }
    setPage(1)
  }

  function startEdit(t: Transaction) {
    setEditId(t.id)
    setEditData({ type: t.type, amount: t.amount, categoryId: t.categoryId, description: t.description, date: t.date.split('T')[0] })
  }

  function saveEdit(t: Transaction) {
    const amt = parseFloat(String(editData.amount ?? t.amount))
    if (isNaN(amt) || amt <= 0) return toast('Invalid amount', 'error')
    dispatch({ type: 'UPDATE_TRANSACTION', payload: { ...t, ...editData, amount: amt, date: new Date((editData.date ?? t.date.split('T')[0]) + 'T12:00:00').toISOString() } })
    setEditId(null)
    toast('Transaction updated', 'success')
  }

  function confirmDelete(id: string) {
    dispatch({ type: 'DELETE_TRANSACTION', payload: id })
    setDeleteId(null)
    toast('Transaction deleted', 'info')
  }

  function exportCSV() {
    const rows = [
      ['Date', 'Type', 'Category', 'Description', 'Amount', 'Source'],
      ...filtered.map(t => {
        const cat = categories.find(c => c.id === t.categoryId)
        return [formatDate(t.date), t.type, cat?.name ?? '', t.description, t.amount.toString(), t.source]
      })
    ]
    downloadCSV(rows, `transactions-${new Date().toISOString().split('T')[0]}.csv`)
    toast('Exported to CSV', 'success')
  }

  const hasFilters = search || typeFilter !== 'all' || catFilter !== 'all' || dateFrom || dateTo

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl animate-fade-up">
      {/* Header */}
      <div className="flex items-start justify-between mb-6 gap-3">
        <div>
          <h1 className="text-lg sm:text-xl font-black text-white">Transactions</h1>
          <p className="text-xs text-slate-600 mt-0.5">{filtered.length} of {state.transactions.length} entries</p>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <button onClick={exportCSV} className="flex items-center gap-2 px-3 py-2 bg-[#0e0e18] hover:bg-[#1a1a2a] border border-[#1a1a2a] text-slate-500 hover:text-slate-300 text-xs font-medium rounded-xl transition-all">
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 flex-shrink-0"><path d="M10.75 2.75a.75.75 0 0 0-1.5 0v8.614L6.295 8.235a.75.75 0 1 0-1.09 1.03l4.25 4.5a.75.75 0 0 0 1.09 0l4.25-4.5a.75.75 0 0 0-1.09-1.03l-2.955 3.129V2.75z" /><path d="M3.5 12.75a.75.75 0 0 0-1.5 0v2.5A2.75 2.75 0 0 0 4.75 18h10.5A2.75 2.75 0 0 0 18 15.25v-2.5a.75.75 0 0 0-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5z" /></svg>
            <span className="hidden sm:block">Export CSV</span>
          </button>
          <button onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-bold rounded-xl transition-all shadow-lg shadow-indigo-500/20 hover:-translate-y-0.5">
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 flex-shrink-0"><path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5z" /></svg>
            <span className="hidden sm:block">Add Transaction</span>
            <span className="sm:hidden">Add</span>
          </button>
        </div>
      </div>

      {/* Inline Add */}
      {showAdd && (
        <div className="mb-5 bg-[#0e0e18] border border-[#1a1a2a] rounded-2xl p-5 animate-slide-down">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-white">New Transaction</h3>
            <button onClick={() => setShowAdd(false)} className="text-slate-600 hover:text-slate-400">
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4"><path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22z" /></svg>
            </button>
          </div>
          <QuickAdd onSuccess={() => { setShowAdd(false); toast('Transaction added', 'success') }} />
        </div>
      )}

      {/* Summary strip */}
      <div className="grid grid-cols-1 xs:grid-cols-3 sm:grid-cols-3 gap-3 mb-5">
        {[
          { label: 'Filtered Income',   val: totalIncome,              color: 'text-emerald-400', bg: 'bg-emerald-500/8  border-emerald-500/15' },
          { label: 'Filtered Expenses', val: totalExpenses,            color: 'text-red-400',     bg: 'bg-red-500/8  border-red-500/15'     },
          { label: 'Net',               val: totalIncome - totalExpenses, color: totalIncome - totalExpenses >= 0 ? 'text-indigo-400' : 'text-red-400', bg: 'bg-indigo-500/8 border-indigo-500/15' },
        ].map(s => (
          <div key={s.label} className={`rounded-xl border px-4 py-3 ${s.bg}`}>
            <p className="text-[10px] text-slate-600 mb-0.5">{s.label}</p>
            <p className={`text-sm font-bold ${s.color}`}>
              {s.val >= 0 ? '' : '−'}{formatCurrency(Math.abs(s.val), sym)}
            </p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-[#0e0e18] border border-[#1a1a2a] rounded-2xl p-3 sm:p-4 mb-5">
        <div className="flex flex-wrap gap-2 sm:gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-[180px]">
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none">
              <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9z" />
            </svg>
            <input type="text" placeholder="Search transactions…" value={search}
              onChange={e => { setSearch(e.target.value); setPage(1) }}
              className="w-full bg-[#090912] border border-[#1a1a2a] focus:border-indigo-500/40 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder:text-slate-700 outline-none transition-colors" />
          </div>

          {/* Type */}
          <div className="flex rounded-xl bg-[#090912] border border-[#1a1a2a] p-0.5 gap-0.5">
            {(['all', 'income', 'expense'] as const).map(t => (
              <button key={t} onClick={() => { setType(t); setPage(1) }}
                className={`px-3 py-2 rounded-lg text-xs font-medium capitalize transition-all ${
                  typeFilter === t ? 'bg-indigo-500/20 text-indigo-400' : 'text-slate-600 hover:text-slate-400'
                }`}>{t}</button>
            ))}
          </div>

          {/* Category */}
          <select value={catFilter} onChange={e => { setCat(e.target.value); setPage(1) }}
            className="bg-[#090912] border border-[#1a1a2a] focus:border-indigo-500/40 rounded-xl px-3 py-2.5 text-xs text-slate-400 outline-none appearance-none min-w-[130px]">
            <option value="all">All categories</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
          </select>

          {/* Date range */}
          <input type="date" value={dateFrom} onChange={e => { setDateFrom(e.target.value); setPage(1) }}
            className="bg-[#090912] border border-[#1a1a2a] focus:border-indigo-500/40 rounded-xl px-3 py-2.5 text-xs text-slate-400 outline-none" />
          <input type="date" value={dateTo} onChange={e => { setDateTo(e.target.value); setPage(1) }}
            className="bg-[#090912] border border-[#1a1a2a] focus:border-indigo-500/40 rounded-xl px-3 py-2.5 text-xs text-slate-400 outline-none" />

          {hasFilters && (
            <button onClick={() => { setSearch(''); setType('all'); setCat('all'); setDateFrom(''); setDateTo(''); setPage(1) }}
              className="px-3 py-2 text-xs text-slate-600 hover:text-slate-400 rounded-xl hover:bg-white/[0.04] transition-colors">
              Clear ✕
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-[#0e0e18] border border-[#1a1a2a] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
        {/* Column headers */}
        <div className="grid grid-cols-[2fr_1fr_1fr_auto] gap-4 px-5 py-3 border-b border-[#1a1a2a] bg-[#090912] min-w-[500px]">
          {[
            { key: 'description' as SortKey, label: 'Description' },
            { key: 'date' as SortKey,        label: 'Date' },
            { key: 'amount' as SortKey,      label: 'Amount' },
          ].map(col => (
            <button key={col.key} onClick={() => sort(col.key)}
              className="flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-slate-400 transition-colors text-left">
              {col.label}
              <span className={`transition-colors ${sortKey === col.key ? 'text-indigo-400' : 'text-slate-800'}`}>
                {sortKey === col.key ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}
              </span>
            </button>
          ))}
          <span className="text-[11px] font-semibold text-slate-600 text-right">Actions</span>
        </div>

        {/* Rows */}
        {paginated.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-slate-600 text-sm">No transactions match your filters.</p>
            {hasFilters && <button onClick={() => { setSearch(''); setType('all'); setCat('all'); setDateFrom(''); setDateTo('') }} className="mt-2 text-xs text-indigo-400 hover:text-indigo-300 transition-colors">Clear filters</button>}
          </div>
        ) : (
          <div>
            {paginated.map((t, idx) => {
              const cat  = categories.find(c => c.id === t.categoryId)
              const isEd = editId === t.id

              if (isEd) {
                return (
                  <div key={t.id} className="grid grid-cols-[2fr_1fr_1fr_auto] gap-3 px-4 py-3 border-b border-[#1a1a2a] bg-indigo-500/5 items-center min-w-[500px]">
                    <input value={editData.description ?? ''} onChange={e => setEditData(p => ({ ...p, description: e.target.value }))}
                      className="bg-[#090912] border border-indigo-500/40 rounded-lg px-3 py-1.5 text-sm text-white outline-none" />
                    <input type="date" value={editData.date ?? ''} onChange={e => setEditData(p => ({ ...p, date: e.target.value }))}
                      className="bg-[#090912] border border-indigo-500/40 rounded-lg px-3 py-1.5 text-sm text-white outline-none" />
                    <div className="flex items-center gap-1">
                      <select value={editData.type ?? t.type} onChange={e => setEditData(p => ({ ...p, type: e.target.value as 'income'|'expense', categoryId: '' }))}
                        className="bg-[#090912] border border-indigo-500/40 rounded-lg px-2 py-1.5 text-xs text-white outline-none appearance-none w-20">
                        <option value="income">Income</option>
                        <option value="expense">Expense</option>
                      </select>
                      <input type="number" step="0.01" value={editData.amount ?? ''} onChange={e => setEditData(p => ({ ...p, amount: parseFloat(e.target.value) }))}
                        className="bg-[#090912] border border-indigo-500/40 rounded-lg px-2 py-1.5 text-sm text-white outline-none w-24" />
                    </div>
                    <div className="flex gap-1.5">
                      <button onClick={() => saveEdit(t)} className="px-3 py-1.5 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-400 text-xs font-medium rounded-lg transition-colors">Save</button>
                      <button onClick={() => setEditId(null)} className="px-3 py-1.5 bg-[#1a1a2a] hover:bg-[#2a2a3a] text-slate-500 text-xs rounded-lg transition-colors">Cancel</button>
                    </div>
                  </div>
                )
              }

              return (
                <div key={t.id} className={`grid grid-cols-[2fr_1fr_1fr_auto] gap-4 px-5 py-3 items-center hover:bg-white/[0.02] transition-colors group min-w-[500px] ${idx < paginated.length - 1 ? 'border-b border-[#1a1a2a]/60' : ''}`}>
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-sm"
                      style={{ backgroundColor: `${cat?.color ?? '#6366f1'}18` }}>
                      {cat?.icon ?? '📦'}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm text-slate-200 truncate font-medium">{t.description}</p>
                      <div className="flex items-center gap-1.5">
                        <p className="text-[10px] text-slate-700">{cat?.name ?? 'Uncategorized'}</p>
                        {t.source === 'telegram' && <span className="text-[9px] px-1 py-0.5 rounded bg-indigo-500/10 text-indigo-500 border border-indigo-500/15">TG</span>}
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-slate-500">{formatDate(t.date)}</p>
                  <p className={`text-sm font-bold tabular-nums ${t.type === 'income' ? 'text-emerald-400' : 'text-red-400'}`}>
                    {t.type === 'income' ? '+' : '−'}{formatCurrency(t.amount, sym)}
                  </p>
                  {/* Always visible on touch, hover on desktop */}
                  <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    <button onClick={() => startEdit(t)} className="p-1.5 hover:bg-indigo-500/15 text-slate-600 hover:text-indigo-400 rounded-lg transition-colors" title="Edit">
                      <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5"><path d="m5.433 13.917 1.262-3.155A4 4 0 0 1 7.58 9.42l6.92-6.918a2.121 2.121 0 0 1 3 3l-6.92 6.918c-.383.383-.84.685-1.343.886l-3.154 1.262a.5.5 0 0 1-.65-.65z" /></svg>
                    </button>
                    <button onClick={() => setDeleteId(t.id)} className="p-1.5 hover:bg-red-500/15 text-slate-600 hover:text-red-400 rounded-lg transition-colors" title="Delete">
                      <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5"><path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482A41.03 41.03 0 0 0 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5zM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4zM8.58 7.72a.75.75 0 0 0-1.5.06l.3 7.5a.75.75 0 1 0 1.5-.06l-.3-7.5zm4.34.06a.75.75 0 1 0-1.5-.06l-.3 7.5a.75.75 0 1 0 1.5.06l.3-7.5z" /></svg>
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
        </div>{/* end overflow-x-auto */}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-t border-[#1a1a2a] bg-[#090912]">
            <p className="text-xs text-slate-700">
              {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, filtered.length)} of {filtered.length}
            </p>
            <div className="flex items-center gap-1">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="px-2.5 sm:px-3 py-1.5 text-xs text-slate-500 hover:text-slate-300 bg-[#0e0e18] hover:bg-[#1a1a2a] border border-[#1a1a2a] rounded-lg disabled:opacity-40 transition-all">←</button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const p = Math.max(1, Math.min(totalPages - 4, page - 2)) + i
                return (
                  <button key={p} onClick={() => setPage(p)}
                    className={`w-7 sm:w-8 h-7 text-xs rounded-lg border transition-all ${page === p ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30' : 'text-slate-600 hover:text-slate-400 bg-[#0e0e18] border-[#1a1a2a] hover:bg-[#1a1a2a]'}`}>{p}</button>
                )
              })}
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="px-2.5 sm:px-3 py-1.5 text-xs text-slate-500 hover:text-slate-300 bg-[#0e0e18] hover:bg-[#1a1a2a] border border-[#1a1a2a] rounded-lg disabled:opacity-40 transition-all">→</button>
            </div>
          </div>
        )}
      </div>

      {/* Delete confirm modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in" onClick={() => setDeleteId(null)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative bg-[#0e0e18] border border-[#1a1a2a] rounded-2xl p-6 w-full max-w-sm shadow-2xl animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="w-12 h-12 rounded-2xl bg-red-500/15 border border-red-500/20 flex items-center justify-center mx-auto mb-4">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-5 h-5 text-red-400">
                <path d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              </svg>
            </div>
            <h3 className="text-sm font-bold text-white text-center mb-2">Delete transaction?</h3>
            <p className="text-xs text-slate-500 text-center mb-5">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-2.5 bg-[#1a1a2a] hover:bg-[#2a2a3a] text-slate-400 text-sm rounded-xl transition-colors">Cancel</button>
              <button onClick={() => confirmDelete(deleteId)} className="flex-1 py-2.5 bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/20 text-sm font-semibold rounded-xl transition-colors">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
