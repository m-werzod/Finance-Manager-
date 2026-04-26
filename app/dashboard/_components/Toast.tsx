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
        {items.map(t => <Toast key={t.id} item={t} onDismiss={() => remove(t.id)} />)}
      </div>
    </ToastContext.Provider>
  )
}

function Toast({ item, onDismiss }: { item: ToastItem; onDismiss: () => void }) {
  const [vis, setVis] = useState(false)
  useEffect(() => {
    const t1 = setTimeout(() => setVis(true), 10)
    const t2 = setTimeout(() => setVis(false), 3200)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [])

  const styles = {
    success: { wrap: 'bg-emerald-500/12 border-emerald-500/25', icon: '✓', iconCls: 'text-emerald-400 border-emerald-500/30' },
    error:   { wrap: 'bg-red-500/12 border-red-500/25',         icon: '✕', iconCls: 'text-red-400 border-red-500/30'         },
    info:    { wrap: 'bg-indigo-500/12 border-indigo-500/25',   icon: 'i', iconCls: 'text-indigo-400 border-indigo-500/30'   },
    warning: { wrap: 'bg-amber-500/12 border-amber-500/25',     icon: '!', iconCls: 'text-amber-400 border-amber-500/30'     },
  }[item.type]

  return (
    <div
      onClick={onDismiss}
      className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-xl backdrop-blur-md cursor-pointer select-none transition-all duration-300 ${styles.wrap} ${vis ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'}`}
    >
      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold flex-shrink-0 border ${styles.iconCls}`}>
        {styles.icon}
      </span>
      <span className="text-sm text-slate-200 max-w-[260px]">{item.message}</span>
    </div>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be inside ToastProvider')
  return ctx.toast
}
