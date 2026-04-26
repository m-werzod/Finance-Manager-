'use client'

import {
  createContext, useContext, useReducer, useEffect, useCallback,
  type ReactNode, type Dispatch
} from 'react'
import { Transaction, Category, Goal, RecurringRule, AppSettings } from './types'
import {
  DEFAULT_CATEGORIES, SEED_TRANSACTIONS, SEED_GOALS,
  SEED_RECURRING, DEFAULT_SETTINGS,
} from './defaults'

// ─── State ────────────────────────────────────────────────────────────────────

interface DashboardState {
  transactions: Transaction[]
  categories: Category[]
  goals: Goal[]
  recurring: RecurringRule[]
  settings: AppSettings
  lastSync: string | null
}

const INITIAL_STATE: DashboardState = {
  transactions: [],
  categories:   DEFAULT_CATEGORIES,
  goals:        SEED_GOALS,
  recurring:    SEED_RECURRING,
  settings:     DEFAULT_SETTINGS,
  lastSync:     null,
}

// ─── Actions ──────────────────────────────────────────────────────────────────

type Action =
  | { type: 'LOAD_STATE';           payload: DashboardState }
  | { type: 'ADD_TRANSACTION';      payload: Transaction }
  | { type: 'UPDATE_TRANSACTION';   payload: Transaction }
  | { type: 'DELETE_TRANSACTION';   payload: string }
  | { type: 'ADD_CATEGORY';         payload: Category }
  | { type: 'UPDATE_CATEGORY';      payload: Category }
  | { type: 'DELETE_CATEGORY';      payload: string }
  | { type: 'ADD_GOAL';             payload: Goal }
  | { type: 'UPDATE_GOAL';          payload: Goal }
  | { type: 'DELETE_GOAL';          payload: string }
  | { type: 'ADD_RECURRING';        payload: RecurringRule }
  | { type: 'UPDATE_RECURRING';     payload: RecurringRule }
  | { type: 'DELETE_RECURRING';     payload: string }
  | { type: 'UPDATE_SETTINGS';      payload: Partial<AppSettings> }
  | { type: 'TELEGRAM_SYNC';        payload: Transaction[] }
  | { type: 'COMPLETE_ONBOARDING' }

// ─── Reducer ──────────────────────────────────────────────────────────────────

function reducer(state: DashboardState, action: Action): DashboardState {
  switch (action.type) {
    case 'LOAD_STATE':
      return action.payload

    case 'ADD_TRANSACTION':
      return { ...state, transactions: [action.payload, ...state.transactions] }

    case 'UPDATE_TRANSACTION':
      return { ...state, transactions: state.transactions.map(t => t.id === action.payload.id ? action.payload : t) }

    case 'DELETE_TRANSACTION':
      return { ...state, transactions: state.transactions.filter(t => t.id !== action.payload) }

    case 'ADD_CATEGORY':
      return { ...state, categories: [...state.categories, action.payload] }

    case 'UPDATE_CATEGORY':
      return { ...state, categories: state.categories.map(c => c.id === action.payload.id ? action.payload : c) }

    case 'DELETE_CATEGORY':
      return { ...state, categories: state.categories.filter(c => c.id !== action.payload) }

    case 'ADD_GOAL':
      return { ...state, goals: [...state.goals, action.payload] }

    case 'UPDATE_GOAL':
      return { ...state, goals: state.goals.map(g => g.id === action.payload.id ? action.payload : g) }

    case 'DELETE_GOAL':
      return { ...state, goals: state.goals.filter(g => g.id !== action.payload) }

    case 'ADD_RECURRING':
      return { ...state, recurring: [...state.recurring, action.payload] }

    case 'UPDATE_RECURRING':
      return { ...state, recurring: state.recurring.map(r => r.id === action.payload.id ? action.payload : r) }

    case 'DELETE_RECURRING':
      return { ...state, recurring: state.recurring.filter(r => r.id !== action.payload) }

    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.payload } }

    case 'TELEGRAM_SYNC': {
      const existingIds = new Set(state.transactions.map(t => t.id))
      const newTxns = action.payload.filter(t => !existingIds.has(t.id))
      return {
        ...state,
        transactions: [...newTxns, ...state.transactions],
        lastSync: new Date().toISOString(),
      }
    }

    case 'COMPLETE_ONBOARDING':
      return { ...state, settings: { ...state.settings, onboardingComplete: true } }

    default:
      return state
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'fintrack_v2'

interface DashboardContextType {
  state: DashboardState
  dispatch: Dispatch<Action>
}

const DashboardContext = createContext<DashboardContextType | null>(null)

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE)

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const saved = JSON.parse(raw) as DashboardState
        dispatch({ type: 'LOAD_STATE', payload: saved })
      } else {
        // First time — seed with demo data
        dispatch({ type: 'LOAD_STATE', payload: { ...INITIAL_STATE, transactions: SEED_TRANSACTIONS } })
      }
    } catch {
      dispatch({ type: 'LOAD_STATE', payload: { ...INITIAL_STATE, transactions: SEED_TRANSACTIONS } })
    }
  }, [])

  // Persist to localStorage on every change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch { /* quota exceeded */ }
  }, [state])

  return (
    <DashboardContext.Provider value={{ state, dispatch }}>
      {children}
    </DashboardContext.Provider>
  )
}

// ─── Hooks ────────────────────────────────────────────────────────────────────

export function useDashboard() {
  const ctx = useContext(DashboardContext)
  if (!ctx) throw new Error('useDashboard must be inside DashboardProvider')
  return ctx
}

export function useCategories() {
  return useDashboard().state.categories
}

export function useCategory(id: string) {
  return useDashboard().state.categories.find(c => c.id === id)
}
