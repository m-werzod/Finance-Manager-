'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'

export default function KeyboardShortcuts() {
  const router = useRouter()
  const t = useTranslations('shortcuts')
  const [open, setOpen] = useState(false)

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement).tagName.toLowerCase()
      if (['input', 'textarea', 'select'].includes(tag)) return
      if (e.key === '?' && !e.metaKey && !e.ctrlKey) { setOpen(v => !v); return }
      if (e.key === 'Escape') { setOpen(false); return }
      if (e.altKey) {
        const map: Record<string, string> = { '1': '/dashboard', '2': '/dashboard/transactions', '3': '/dashboard/analytics', '4': '/dashboard/categories', '5': '/dashboard/insights' }
        if (map[e.key]) { e.preventDefault(); router.push(map[e.key]) }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [router])

  const shortcuts = [
    { keys: ['Alt', '1'], desc: t('overview')      },
    { keys: ['Alt', '2'], desc: t('transactions')  },
    { keys: ['Alt', '3'], desc: t('analytics')     },
    { keys: ['Alt', '4'], desc: t('categories')    },
    { keys: ['Alt', '5'], desc: t('insights')      },
    { keys: ['?'],        desc: t('toggle')        },
    { keys: ['Esc'],      desc: t('close')         },
  ]

  return (
    <>
      <button onClick={() => setOpen(true)}
        className="fixed bottom-5 left-[252px] z-40 w-7 h-7 rounded-lg bg-[#1a1a2a] border border-[#1e1e2e] text-slate-700 hover:text-slate-500 text-xs flex items-center justify-center transition-colors hidden lg:flex"
        title={t('title')}>?</button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative bg-[#0e0e18] border border-[#1e1e2e] rounded-2xl p-5 w-full max-w-xs shadow-2xl animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white">{t('title')}</h3>
              <button onClick={() => setOpen(false)} className="text-slate-600 hover:text-slate-400">
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4"><path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22z" /></svg>
              </button>
            </div>
            <div className="space-y-1">
              {shortcuts.map(s => (
                <div key={s.desc} className="flex items-center justify-between px-2 py-2 rounded-lg hover:bg-white/[0.03]">
                  <span className="text-xs text-slate-500">{s.desc}</span>
                  <div className="flex gap-1">
                    {s.keys.map((k, i) => (
                      <kbd key={i} className="px-1.5 py-0.5 bg-[#1a1a2a] border border-[#2d2d3d] rounded text-[10px] text-slate-400 font-mono">{k}</kbd>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
