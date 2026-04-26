'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { useDashboard, useCategories } from '../../_lib/store'
import { uid } from '../../_lib/utils'
import { Transaction } from '../../_lib/types'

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

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid grid-cols-2 gap-1 p-1 bg-[#090912] rounded-xl border border-[#1a1a2a]">
        {(['expense', 'income'] as const).map(tp => (
          <button key={tp} type="button" onClick={() => { setType(tp); setCatId('') }}
            className={`py-2 rounded-lg text-sm font-semibold transition-all ${
              type === tp
                ? tp === 'expense' ? 'bg-red-500/18 text-red-400' : 'bg-emerald-500/18 text-emerald-400'
                : 'text-slate-600 hover:text-slate-400'
            }`}>
            {tp === 'expense' ? t('expense') : t('income')}
          </button>
        ))}
      </div>

      <div className="relative">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-bold pointer-events-none">$</span>
        <input type="number" min="0.01" step="0.01" placeholder={t('amountPlaceholder')}
          value={amount} onChange={e => { setAmount(e.target.value); setError('') }}
          className="w-full bg-[#090912] border border-[#1a1a2a] focus:border-indigo-500/50 rounded-xl pl-8 pr-4 py-3 text-white text-sm placeholder:text-slate-700 outline-none transition-colors" />
      </div>

      <input type="text" placeholder={t('descPlaceholder')}
        value={desc} onChange={e => { setDesc(e.target.value); setError('') }}
        className="w-full bg-[#090912] border border-[#1a1a2a] focus:border-indigo-500/50 rounded-xl px-4 py-3 text-white text-sm placeholder:text-slate-700 outline-none transition-colors" />

      <select value={catId} onChange={e => { setCatId(e.target.value); setError('') }}
        className="w-full bg-[#090912] border border-[#1a1a2a] focus:border-indigo-500/50 rounded-xl px-4 py-3 text-sm text-white outline-none transition-colors appearance-none">
        <option value="">{t('categoryPlaceholder')}</option>
        {cats.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
      </select>

      <input type="date" value={date} onChange={e => setDate(e.target.value)}
        className="w-full bg-[#090912] border border-[#1a1a2a] focus:border-indigo-500/50 rounded-xl px-4 py-3 text-white text-sm outline-none transition-colors" />

      {error && <p className="text-xs text-red-400 pl-1">{error}</p>}

      <button type="submit"
        className={`w-full py-3 rounded-xl text-sm font-bold transition-all duration-200 ${
          done
            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
            : type === 'expense'
            ? 'bg-red-500/12 hover:bg-red-500/20 text-red-400 border border-red-500/20 hover:shadow-lg hover:shadow-red-500/10'
            : 'bg-emerald-500/12 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 hover:shadow-lg hover:shadow-emerald-500/10'
        }`}>
        {done ? t('logged') : type === 'expense' ? t('logExpense') : t('logIncome')}
      </button>
    </form>
  )
}
