export type TransactionType = 'income' | 'expense'
export type TransactionSource = 'manual' | 'telegram' | 'import'
export type RecurringFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly'

export interface Transaction {
  id: string
  type: TransactionType
  amount: number
  categoryId: string
  description: string
  date: string          // ISO string
  source: TransactionSource
  tags?: string[]
  recurringId?: string  // links to a RecurringRule
  note?: string
}

export interface Category {
  id: string
  name: string
  icon: string
  type: 'income' | 'expense' | 'both'
  color: string         // hex or tailwind token
  budget?: number       // optional monthly budget cap
}

export interface RecurringRule {
  id: string
  name: string
  type: TransactionType
  amount: number
  categoryId: string
  frequency: RecurringFrequency
  startDate: string
  endDate?: string
  active: boolean
  lastProcessed?: string
}

export interface Goal {
  id: string
  name: string
  targetAmount: number
  currentAmount: number
  deadline?: string
  icon: string
  color: string
}

export interface AppSettings {
  currency: string
  currencySymbol: string
  telegramConnected: boolean
  telegramUsername?: string
  theme: 'dark'
  onboardingComplete: boolean
}

export interface MonthlyMetrics {
  income: number
  expenses: number
  net: number
}

export interface CategoryBreakdown {
  categoryId: string
  total: number
  count: number
  pct: number
}
