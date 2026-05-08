'use client'

import { useLocale } from 'next-intl'
import { useTransition, useState, useRef, useEffect } from 'react'
import { setLocale } from '../../actions/locale'

const LANGS = [
  { code: 'en', label: 'English', short: 'EN', flag: '🇬🇧' },
  { code: 'uz', label: "O'zbek",  short: 'UZ', flag: '🇺🇿' },
  { code: 'ru', label: 'Русский', short: 'RU', flag: '🇷🇺' },
] as const

export default function HeaderLanguageSwitcher() {
  const locale = useLocale()
  const [isPending, startTransition] = useTransition()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const current = LANGS.find(l => l.code === locale) ?? LANGS[0]

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    if (open) document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  function choose(code: string) {
    setOpen(false)
    startTransition(async () => { await setLocale(code) })
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(v => !v)}
        disabled={isPending}
        aria-label="Change language"
        aria-expanded={open}
        className={`flex items-center gap-1.5 h-8 px-2.5 rounded-lg border text-xs font-semibold transition-all ${
          open
            ? 'bg-indigo-500/15 border-indigo-500/35 text-indigo-500 dark:text-indigo-300'
            : 'bg-surface border-app-border text-content-3 hover:text-content-2 hover:border-app-border-strong hover:bg-surface-raised'
        } ${isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        {isPending ? (
          <span className="w-3.5 h-3.5 border border-current border-t-transparent rounded-full animate-spin" />
        ) : (
          <span className="text-sm leading-none select-none">{current.flag}</span>
        )}
        <span className="hidden sm:block tracking-wide">{current.short}</span>
        <svg
          viewBox="0 0 20 20" fill="currentColor"
          className={`w-2.5 h-2.5 text-content-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        >
          <path fillRule="evenodd" d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06z" />
        </svg>
      </button>

      {open && (
        <div className="absolute top-full right-0 mt-2 w-44 bg-surface border border-app-border rounded-2xl shadow-2xl shadow-black/20 dark:shadow-black/60 overflow-hidden z-50 animate-fade-in">
          <div className="px-3 py-2 border-b border-app-border">
            <p className="text-[10px] font-semibold text-content-4 uppercase tracking-widest">Language</p>
          </div>
          <div className="p-1">
            {LANGS.map(lang => (
              <button
                key={lang.code}
                onClick={() => choose(lang.code)}
                className={`flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl text-left text-xs transition-all ${
                  lang.code === locale
                    ? 'bg-indigo-500/15 text-indigo-500 dark:text-indigo-300'
                    : 'text-content-3 hover:bg-app-border hover:text-content-2'
                }`}
              >
                <span className="text-base leading-none flex-shrink-0 select-none">{lang.flag}</span>
                <span className="flex-1 font-medium">{lang.label}</span>
                <span className={`text-[10px] font-bold tracking-wide ${lang.code === locale ? 'text-indigo-400' : 'text-content-4'}`}>
                  {lang.short}
                </span>
                {lang.code === locale && (
                  <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0">
                    <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143z" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
