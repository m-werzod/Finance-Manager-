import { Category, Transaction, Goal, RecurringRule, AppSettings } from './types'
import { uid } from './utils'

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-sales',      name: 'Sales',          icon: 'dollar',      type: 'income',  color: '#10b981' },
  { id: 'cat-services',   name: 'Services',        icon: 'tool',        type: 'income',  color: '#6366f1' },
  { id: 'cat-freelance',  name: 'Freelance',       icon: 'code',        type: 'income',  color: '#8b5cf6' },
  { id: 'cat-invest',     name: 'Investments',     icon: 'trending-up', type: 'income',  color: '#06b6d4' },
  { id: 'cat-rent-in',    name: 'Rent Income',     icon: 'home',        type: 'income',  color: '#f59e0b' },
  { id: 'cat-rent',       name: 'Office Rent',     icon: 'building',    type: 'expense', color: '#ef4444', budget: 2000 },
  { id: 'cat-salaries',   name: 'Salaries',        icon: 'users',       type: 'expense', color: '#f97316', budget: 8000 },
  { id: 'cat-marketing',  name: 'Marketing',       icon: 'megaphone',   type: 'expense', color: '#ec4899', budget: 1500 },
  { id: 'cat-software',   name: 'Software/SaaS',   icon: 'settings',    type: 'expense', color: '#a78bfa', budget: 500  },
  { id: 'cat-utilities',  name: 'Utilities',       icon: 'bolt',        type: 'expense', color: '#fbbf24', budget: 300  },
  { id: 'cat-travel',     name: 'Travel',          icon: 'plane',       type: 'expense', color: '#38bdf8' },
  { id: 'cat-supplies',   name: 'Supplies',        icon: 'box',         type: 'expense', color: '#84cc16' },
  { id: 'cat-tax',        name: 'Taxes & Fees',    icon: 'receipt',     type: 'expense', color: '#f43f5e' },
  { id: 'cat-misc',       name: 'Miscellaneous',   icon: 'grid',        type: 'both',    color: '#94a3b8' },
]

function daysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString()
}

function monthsAgo(n: number, day = 15): string {
  const d = new Date()
  d.setMonth(d.getMonth() - n)
  d.setDate(day)
  return d.toISOString()
}

export const SEED_TRANSACTIONS: Transaction[] = [
  // ── Current month ──────────────────────────────────────
  { id: uid(), type: 'income',  amount: 12400, categoryId: 'cat-sales',     description: 'E-commerce product sales',    date: daysAgo(2),  source: 'telegram' },
  { id: uid(), type: 'income',  amount: 3200,  categoryId: 'cat-services',  description: 'Website dev project',         date: daysAgo(4),  source: 'manual'   },
  { id: uid(), type: 'income',  amount: 800,   categoryId: 'cat-freelance', description: 'Logo design client',          date: daysAgo(6),  source: 'manual'   },
  { id: uid(), type: 'expense', amount: 2000,  categoryId: 'cat-rent',      description: 'Monthly office rent',         date: daysAgo(1),  source: 'telegram' },
  { id: uid(), type: 'expense', amount: 7500,  categoryId: 'cat-salaries',  description: 'Team salaries — April',       date: daysAgo(3),  source: 'telegram' },
  { id: uid(), type: 'expense', amount: 420,   categoryId: 'cat-marketing', description: 'Google Ads spend',            date: daysAgo(5),  source: 'telegram' },
  { id: uid(), type: 'expense', amount: 119,   categoryId: 'cat-software',  description: 'Vercel Pro subscription',     date: daysAgo(7),  source: 'manual'   },
  { id: uid(), type: 'expense', amount: 89,    categoryId: 'cat-software',  description: 'Figma seats',                 date: daysAgo(8),  source: 'manual'   },
  { id: uid(), type: 'expense', amount: 210,   categoryId: 'cat-utilities', description: 'Electricity bill',           date: daysAgo(9),  source: 'telegram' },
  { id: uid(), type: 'expense', amount: 340,   categoryId: 'cat-supplies',  description: 'Printer & stationery',        date: daysAgo(11), source: 'manual'   },
  { id: uid(), type: 'income',  amount: 1500,  categoryId: 'cat-invest',    description: 'Dividend payout',            date: daysAgo(10), source: 'manual'   },
  { id: uid(), type: 'expense', amount: 675,   categoryId: 'cat-travel',    description: 'Client meeting flight',       date: daysAgo(12), source: 'telegram' },

  // ── Last month ─────────────────────────────────────────
  { id: uid(), type: 'income',  amount: 9800,  categoryId: 'cat-sales',     description: 'Product batch sale',         date: monthsAgo(1,  5), source: 'telegram' },
  { id: uid(), type: 'income',  amount: 2600,  categoryId: 'cat-services',  description: 'Consulting retainer',        date: monthsAgo(1, 10), source: 'manual'   },
  { id: uid(), type: 'income',  amount: 1200,  categoryId: 'cat-freelance', description: 'UI kit license',             date: monthsAgo(1, 12), source: 'manual'   },
  { id: uid(), type: 'expense', amount: 2000,  categoryId: 'cat-rent',      description: 'Monthly office rent',        date: monthsAgo(1,  2), source: 'telegram' },
  { id: uid(), type: 'expense', amount: 7500,  categoryId: 'cat-salaries',  description: 'Team salaries — March',      date: monthsAgo(1,  3), source: 'telegram' },
  { id: uid(), type: 'expense', amount: 890,   categoryId: 'cat-marketing', description: 'Facebook Ads',               date: monthsAgo(1,  8), source: 'telegram' },
  { id: uid(), type: 'expense', amount: 208,   categoryId: 'cat-software',  description: 'Software subscriptions',     date: monthsAgo(1,  6), source: 'manual'   },
  { id: uid(), type: 'expense', amount: 195,   categoryId: 'cat-utilities', description: 'Internet & phone',           date: monthsAgo(1, 14), source: 'telegram' },
  { id: uid(), type: 'expense', amount: 1200,  categoryId: 'cat-tax',       description: 'VAT quarterly payment',      date: monthsAgo(1, 20), source: 'manual'   },

  // ── 2 months ago ───────────────────────────────────────
  { id: uid(), type: 'income',  amount: 11200, categoryId: 'cat-sales',     description: 'Monthly product revenue',   date: monthsAgo(2, 10), source: 'telegram' },
  { id: uid(), type: 'income',  amount: 3000,  categoryId: 'cat-services',  description: 'Dev project milestone',     date: monthsAgo(2, 15), source: 'manual'   },
  { id: uid(), type: 'expense', amount: 2000,  categoryId: 'cat-rent',      description: 'Office rent',               date: monthsAgo(2,  2), source: 'telegram' },
  { id: uid(), type: 'expense', amount: 7500,  categoryId: 'cat-salaries',  description: 'Team salaries',             date: monthsAgo(2,  3), source: 'telegram' },
  { id: uid(), type: 'expense', amount: 560,   categoryId: 'cat-marketing', description: 'Ad campaigns',              date: monthsAgo(2, 12), source: 'telegram' },
  { id: uid(), type: 'expense', amount: 2400,  categoryId: 'cat-marketing', description: 'Trade show booth',          date: monthsAgo(2, 18), source: 'manual'   },
  { id: uid(), type: 'expense', amount: 300,   categoryId: 'cat-travel',    description: 'Conference travel',         date: monthsAgo(2, 20), source: 'telegram' },

  // ── 3 months ago ───────────────────────────────────────
  { id: uid(), type: 'income',  amount: 8500,  categoryId: 'cat-sales',     description: 'Product sales',             date: monthsAgo(3, 10), source: 'telegram' },
  { id: uid(), type: 'income',  amount: 4200,  categoryId: 'cat-services',  description: 'Long-term contract',        date: monthsAgo(3, 15), source: 'manual'   },
  { id: uid(), type: 'expense', amount: 2000,  categoryId: 'cat-rent',      description: 'Office rent',               date: monthsAgo(3,  2), source: 'telegram' },
  { id: uid(), type: 'expense', amount: 7200,  categoryId: 'cat-salaries',  description: 'Team salaries',             date: monthsAgo(3,  3), source: 'telegram' },
  { id: uid(), type: 'expense', amount: 750,   categoryId: 'cat-marketing', description: 'Marketing spend',           date: monthsAgo(3, 12), source: 'telegram' },
  { id: uid(), type: 'expense', amount: 480,   categoryId: 'cat-supplies',  description: 'Office refurb items',       date: monthsAgo(3, 22), source: 'manual'   },

  // ── 4–5 months ago ─────────────────────────────────────
  { id: uid(), type: 'income',  amount: 7900,  categoryId: 'cat-sales',     description: 'Sales revenue',             date: monthsAgo(4, 10), source: 'telegram' },
  { id: uid(), type: 'income',  amount: 2100,  categoryId: 'cat-freelance', description: 'App design contract',       date: monthsAgo(4, 18), source: 'manual'   },
  { id: uid(), type: 'expense', amount: 2000,  categoryId: 'cat-rent',      description: 'Office rent',               date: monthsAgo(4,  2), source: 'telegram' },
  { id: uid(), type: 'expense', amount: 7200,  categoryId: 'cat-salaries',  description: 'Team salaries',             date: monthsAgo(4,  3), source: 'telegram' },
  { id: uid(), type: 'expense', amount: 620,   categoryId: 'cat-marketing', description: 'Marketing',                 date: monthsAgo(4, 14), source: 'telegram' },
  { id: uid(), type: 'income',  amount: 10500, categoryId: 'cat-sales',     description: 'Sales revenue',             date: monthsAgo(5, 10), source: 'telegram' },
  { id: uid(), type: 'expense', amount: 2000,  categoryId: 'cat-rent',      description: 'Office rent',               date: monthsAgo(5,  2), source: 'telegram' },
  { id: uid(), type: 'expense', amount: 7200,  categoryId: 'cat-salaries',  description: 'Team salaries',             date: monthsAgo(5,  3), source: 'telegram' },
  { id: uid(), type: 'expense', amount: 900,   categoryId: 'cat-marketing', description: 'Seasonal campaign',         date: monthsAgo(5, 15), source: 'telegram' },
]

export const SEED_GOALS: Goal[] = [
  { id: 'goal-1', name: 'Emergency Fund',      targetAmount: 25000, currentAmount: 14200, icon: 'shield',   color: '#6366f1' },
  { id: 'goal-2', name: 'New Equipment',       targetAmount: 8000,  currentAmount: 5400,  icon: 'monitor',  color: '#10b981' },
  { id: 'goal-3', name: 'Marketing Budget Q3', targetAmount: 5000,  currentAmount: 1200,  icon: 'megaphone',color: '#f59e0b' },
]

export const SEED_RECURRING: RecurringRule[] = [
  { id: 'rec-1', name: 'Office Rent',         type: 'expense', amount: 2000, categoryId: 'cat-rent',     frequency: 'monthly', startDate: monthsAgo(6, 1),  active: true },
  { id: 'rec-2', name: 'Team Salaries',       type: 'expense', amount: 7500, categoryId: 'cat-salaries', frequency: 'monthly', startDate: monthsAgo(6, 3),  active: true },
  { id: 'rec-3', name: 'Vercel Pro',          type: 'expense', amount: 119,  categoryId: 'cat-software', frequency: 'monthly', startDate: monthsAgo(3, 7),  active: true },
  { id: 'rec-4', name: 'Consulting Retainer', type: 'income',  amount: 2600, categoryId: 'cat-services', frequency: 'monthly', startDate: monthsAgo(4, 10), active: true },
]

export const DEFAULT_SETTINGS: AppSettings = {
  currency: 'USD',
  currencySymbol: '$',
  telegramConnected: true,
  telegramUsername: '@fintrack_bot',
  theme: 'dark',
  onboardingComplete: false,
}
