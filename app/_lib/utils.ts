import { Transaction, MonthlyMetrics, CategoryBreakdown } from './types'

export function uid(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

export function formatCurrency(amount: number, symbol = '$'): string {
  const abs = Math.abs(amount)
  if (abs >= 1_000_000) return symbol + (abs / 1_000_000).toFixed(1) + 'M'
  if (abs >= 1_000)     return symbol + (abs / 1_000).toFixed(1) + 'K'
  return symbol + abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function formatDateShort(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function getMonthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

export function getCurrentMonthKey(): string {
  return getMonthKey(new Date())
}

export function getPreviousMonthKey(): string {
  const d = new Date()
  d.setMonth(d.getMonth() - 1)
  return getMonthKey(d)
}

export function getMonthLabel(key: string): string {
  const [y, m] = key.split('-')
  return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

export function getTransactionsForMonth(txns: Transaction[], monthKey: string): Transaction[] {
  return txns.filter(t => t.date.startsWith(monthKey))
}

export function computeMonthlyMetrics(txns: Transaction[]): MonthlyMetrics {
  let income = 0, expenses = 0
  for (const t of txns) {
    if (t.type === 'income') income += t.amount
    else expenses += t.amount
  }
  return { income, expenses, net: income - expenses }
}

export function getCategoryBreakdown(
  txns: Transaction[],
  type: 'income' | 'expense'
): CategoryBreakdown[] {
  const filtered = txns.filter(t => t.type === type)
  const total = filtered.reduce((s, t) => s + t.amount, 0)
  const map: Record<string, { total: number; count: number }> = {}
  for (const t of filtered) {
    if (!map[t.categoryId]) map[t.categoryId] = { total: 0, count: 0 }
    map[t.categoryId].total += t.amount
    map[t.categoryId].count++
  }
  return Object.entries(map)
    .map(([categoryId, d]) => ({
      categoryId,
      total: d.total,
      count: d.count,
      pct: total > 0 ? (d.total / total) * 100 : 0,
    }))
    .sort((a, b) => b.total - a.total)
}

export function getLast12Months(): string[] {
  const keys: string[] = []
  const d = new Date()
  for (let i = 11; i >= 0; i--) {
    const copy = new Date(d)
    copy.setMonth(copy.getMonth() - i)
    keys.push(getMonthKey(copy))
  }
  return keys
}

export function getLast6Months(): string[] {
  return getLast12Months().slice(6)
}

export function pctChange(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0
  return ((current - previous) / previous) * 100
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val))
}

export function detectAnomalies(
  txns: Transaction[],
  categoryId: string,
  monthKeys: string[]
): { isAnomaly: boolean; zScore: number; avg: number; current: number } {
  const amounts = monthKeys.slice(0, -1).map(k =>
    getTransactionsForMonth(txns, k)
      .filter(t => t.categoryId === categoryId)
      .reduce((s, t) => s + t.amount, 0)
  )
  const currentKey = monthKeys[monthKeys.length - 1]
  const current = getTransactionsForMonth(txns, currentKey)
    .filter(t => t.categoryId === categoryId)
    .reduce((s, t) => s + t.amount, 0)

  if (amounts.length < 2) return { isAnomaly: false, zScore: 0, avg: current, current }
  const avg = amounts.reduce((s, v) => s + v, 0) / amounts.length
  const std = Math.sqrt(amounts.reduce((s, v) => s + Math.pow(v - avg, 2), 0) / amounts.length)
  const zScore = std === 0 ? 0 : (current - avg) / std
  return { isAnomaly: Math.abs(zScore) > 1.8, zScore, avg, current }
}

export function downloadCSV(rows: string[][], filename: string) {
  const csv = rows.map(r => r.map(c => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
