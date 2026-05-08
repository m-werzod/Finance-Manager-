'use client'

import { createContext, useContext, useState, useCallback, useEffect } from 'react'

type ToastType = 'success' | 'error' | 'info' | 'warning'
interface ToastItem { id: string; message: string; type: ToastType }

const ToastContext = createContext<{ toast: (msg: string, type?: ToastType) => void } | null>(null)

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const remove = useCallback((id: string) => setItems(p => p.filter(t => t.id !== id)), [])
  const toast = useCallback((message: string, type: ToastType = 'success') => {
    const id = Math.random().toString(36).slice(2)
    setItems(p => [...p, { id, message, type }])
    setTimeout(() => remove(id), 3800)
  }, [remove])

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 pointer-events-none">
        {items.map(t => <ToastItem key={t.id} item={t} onDismiss={() => remove(t.id)} />)}
      </div>
    </ToastContext.Provider>
  )
}

function ToastItem({ item, onDismiss }: { item: ToastItem; onDismiss: () => void }) {
  const [vis, setVis] = useState(false)
  useEffect(() => {
    const t1 = setTimeout(() => setVis(true), 10)
    const t2 = setTimeout(() => setVis(false), 3200)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [])

  const cfg = {
    success: {
      wrap: 'bg-white dark:bg-surface border-emerald-200 dark:border-emerald-500/25 shadow-emerald-100 dark:shadow-none',
      icon: (
        <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 text-emerald-500">
          <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143z" />
        </svg>
      ),
      iconWrap: 'bg-emerald-100 dark:bg-emerald-500/15',
      text: 'text-slate-800 dark:text-slate-200',
    },
    error: {
      wrap: 'bg-white dark:bg-surface border-red-200 dark:border-red-500/25 shadow-red-100 dark:shadow-none',
      icon: (
        <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 text-red-500">
          <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22z" />
        </svg>
      ),
      iconWrap: 'bg-red-100 dark:bg-red-500/15',
      text: 'text-slate-800 dark:text-slate-200',
    },
    info: {
      wrap: 'bg-white dark:bg-surface border-indigo-200 dark:border-indigo-500/25 shadow-indigo-100 dark:shadow-none',
      icon: (
        <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 text-indigo-500">
          <path fillRule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0zm-7-4a1 1 0 1 1-2 0 1 1 0 0 1 2 0zM9 9a.75.75 0 0 0 0 1.5h.253a.25.25 0 0 1 .244.304l-.459 2.066A1.75 1.75 0 0 0 10.747 15H11a.75.75 0 0 0 0-1.5h-.253a.25.25 0 0 1-.244-.304l.459-2.066A1.75 1.75 0 0 0 9.253 9H9z" />
        </svg>
      ),
      iconWrap: 'bg-indigo-100 dark:bg-indigo-500/15',
      text: 'text-slate-800 dark:text-slate-200',
    },
    warning: {
      wrap: 'bg-white dark:bg-surface border-amber-200 dark:border-amber-500/25 shadow-amber-100 dark:shadow-none',
      icon: (
        <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 text-amber-500">
          <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.17 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 5a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0v-3.5A.75.75 0 0 1 10 5zm0 9a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" />
        </svg>
      ),
      iconWrap: 'bg-amber-100 dark:bg-amber-500/15',
      text: 'text-slate-800 dark:text-slate-200',
    },
  }[item.type]

  return (
    <div
      onClick={onDismiss}
      className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-lg backdrop-blur-md cursor-pointer select-none transition-all duration-300 ${cfg.wrap} ${vis ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}`}
    >
      <span className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${cfg.iconWrap}`}>
        {cfg.icon}
      </span>
      <span className={`text-sm font-medium max-w-[260px] ${cfg.text}`}>{item.message}</span>
    </div>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be inside ToastProvider')
  return ctx.toast
}
