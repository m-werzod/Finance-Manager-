'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useDashboard, useCategories } from '../../_lib/store'
import { uid } from '../../_lib/utils'
import { Transaction } from '../../_lib/types'
import CategoryIcon from './CategoryIcon'

export default function QuickAdd({ onSuccess }: { onSuccess?: () => void }) {
  const { dispatch } = useDashboard()
  const categories = useCategories()
  const t = useTranslations('quickAdd')
  const [type, setType] = useState<'income' | 'expense'>('expense')
  const [amount, setAmount] = useState('')
  const [catId, setCatId] = useState('')
  const [desc, setDesc] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  const cats = categories.filter(c => c.type === type || c.type === 'both')

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const amt = parseFloat(amount)
    if (!amount || isNaN(amt) || amt <= 0) return setError(t('invalidAmount'))
    if (!catId) return setError(t('pickCategory'))
    if (!desc.trim()) return setError(t('addDescription'))

    dispatch({
      type: 'ADD_TRANSACTION',
      payload: {
        id: uid(), type, amount: amt,
        categoryId: catId,
        description: desc.trim(),
        date: new Date(date + 'T12:00:00').toISOString(),
        source: 'manual',
      } as Transaction,
    })
    setDone(true)
    setAmount(''); setDesc(''); setCatId(''); setError('')
    setTimeout(() => { setDone(false); onSuccess?.() }, 1600)
  }

  const inputCls = 'w-full bg-bg border border-app-border focus:border-indigo-500/50 rounded-xl px-4 py-3 text-content-1 text-sm placeholder:text-content-4 outline-none transition-colors'

  return (
    <form onSubmit={submit} className="space-y-3">
      {/* Type toggle */}
      <div className="grid grid-cols-2 gap-1 p-1 bg-bg rounded-xl border border-app-border">
        {(['expense', 'income'] as const).map(tp => (
          <button key={tp} type="button" onClick={() => { setType(tp); setCatId('') }}
            className={`py-2 rounded-lg text-sm font-semibold transition-all ${
              type === tp
                ? tp === 'expense'
                  ? 'bg-red-500/15 text-red-500'
                  : 'bg-emerald-500/15 text-emerald-500'
                : 'text-content-4 hover:text-content-3'
            }`}>
            {tp === 'expense' ? t('expense') : t('income')}
          </button>
        ))}
      </div>

      {/* Amount */}
      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-content-3 text-sm font-bold pointer-events-none">$</span>
        <input type="number" min="0.01" step="0.01" placeholder={t('amountPlaceholder')}
          value={amount} onChange={e => { setAmount(e.target.value); setError('') }}
          className={`${inputCls} pl-8`} />
      </div>

      {/* Description */}
      <input type="text" placeholder={t('descPlaceholder')}
        value={desc} onChange={e => { setDesc(e.target.value); setError('') }}
        className={inputCls} />

      {/* Category */}
      <div className="space-y-1.5">
        <div className="grid grid-cols-2 gap-1.5 max-h-32 overflow-y-auto">
          {cats.map(cat => (
            <button
              key={cat.id}
              type="button"
              onClick={() => { setCatId(cat.id); setError('') }}
              className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border text-xs font-medium transition-all text-left ${
                catId === cat.id
                  ? 'border-indigo-500/40 bg-indigo-500/10 text-indigo-500 dark:text-indigo-300'
                  : 'border-app-border bg-bg text-content-3 hover:border-app-border-strong hover:text-content-2'
              }`}
            >
              <CategoryIcon icon={cat.icon} color={cat.color} size="xs" name={cat.name} />
              <span className="truncate">{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Date */}
      <input type="date" value={date} onChange={e => setDate(e.target.value)} className={inputCls} />

      {error && (
        <p className="text-xs text-red-500 flex items-center gap-1.5 pl-1">
          <svg viewBox="0 0 16 16" fill="currentColor" className="w-3 h-3 flex-shrink-0">
            <path d="M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2zm-.75 3.75a.75.75 0 0 1 1.5 0v2.5a.75.75 0 0 1-1.5 0v-2.5zm.75 6a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5z" />
          </svg>
          {error}
        </p>
      )}

      <button type="submit"
        className={`w-full py-3 rounded-xl text-sm font-bold transition-all duration-200 flex items-center justify-center gap-2 ${
          done
            ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/25'
            : type === 'expense'
            ? 'bg-red-500/12 hover:bg-red-500/20 text-red-500 border border-red-500/20 hover:shadow-lg hover:shadow-red-500/10'
            : 'bg-emerald-500/12 hover:bg-emerald-500/20 text-emerald-500 border border-emerald-500/20 hover:shadow-lg hover:shadow-emerald-500/10'
        }`}>
        {done ? (
          <>
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
              <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143z" />
            </svg>
            {t('logged')}
          </>
        ) : (
          type === 'expense' ? t('logExpense') : t('logIncome')
        )}
      </button>
    </form>
  )
}
