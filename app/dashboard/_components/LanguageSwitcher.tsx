'use client'

import { useLocale } from 'next-intl'
import { useTransition, useState } from 'react'
import { setLocale } from '../../actions/locale'

const LANGS = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'uz', label: "O'zbek",  flag: '🇺🇿' },
  { code: 'ru', label: 'Русский', flag: '🇷🇺' },
] as const

export default function LanguageSwitcher() {
  const locale = useLocale()
  const [isPending, startTransition] = useTransition()
  const [open, setOpen] = useState(false)
  const current = LANGS.find(l => l.code === locale) ?? LANGS[0]

  function choose(code: string) {
    setOpen(false)
    startTransition(async () => { await setLocale(code) })
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        disabled={isPending}
        className={`flex items-center gap-2 w-full px-3 py-2.5 rounded-xl border transition-all text-left ${
          open
            ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-500 dark:text-indigo-300'
            : 'bg-surface-raised border-app-border text-content-3 hover:text-content-2 hover:border-app-border-strong'
        } ${isPending ? 'opacity-60' : ''}`}
      >
        <span className="text-base leading-none select-none">{current.flag}</span>
        <span className="flex-1 text-xs font-medium">{current.label}</span>
        <svg
          viewBox="0 0 20 20" fill="currentColor"
          className={`w-3 h-3 text-content-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        >
          <path fillRule="evenodd" d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06z" />
        </svg>
        {isPending && (
          <span className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin ml-1" />
        )}
      </button>

      {open && (
        <div className="absolute bottom-full left-0 right-0 mb-1.5 bg-surface border border-app-border rounded-xl shadow-xl shadow-black/10 dark:shadow-black/50 overflow-hidden z-50 animate-slide-down">
          {LANGS.map(lang => (
            <button
              key={lang.code}
              onClick={() => choose(lang.code)}
              className={`flex items-center gap-2.5 w-full px-3 py-2.5 text-left text-xs transition-colors ${
                lang.code === locale
                  ? 'bg-indigo-500/15 text-indigo-500 dark:text-indigo-300'
                  : 'text-content-3 hover:bg-app-border hover:text-content-2'
              }`}
            >
              <span className="text-base leading-none select-none">{lang.flag}</span>
              <span className="font-medium">{lang.label}</span>
              {lang.code === locale && (
                <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5 ml-auto text-indigo-400">
                  <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143z" />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
