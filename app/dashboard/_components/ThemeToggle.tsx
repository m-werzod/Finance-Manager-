'use client'

import { useTheme } from './ThemeContext'

export default function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const isDark = theme === 'dark'

  return (
    <button
      onClick={toggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`flex items-center justify-center w-8 h-8 rounded-lg border transition-all ${
        isDark
          ? 'bg-surface border-app-border text-content-3 hover:text-content-2 hover:border-app-border-strong'
          : 'bg-surface border-app-border text-content-3 hover:text-content-2 hover:border-app-border-strong'
      }`}
    >
      {isDark ? (
        /* Sun icon — switch to light */
        <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
          <path d="M10 2a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 10 2zM10 15a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-1.5 0v-1.5A.75.75 0 0 1 10 15zM10 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm-5.657-1.343a.75.75 0 0 1 1.061 0l1.061 1.06a.75.75 0 0 1-1.06 1.06L4.282 6.718a.75.75 0 0 1 0-1.06zm10.375 8.482a.75.75 0 0 1 1.061 0 .75.75 0 0 1 0 1.06l-1.06 1.06a.75.75 0 0 1-1.061-1.06l1.06-1.06zM2 10a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 0 1.5h-1.5A.75.75 0 0 1 2 10zm13.75-.75h1.5a.75.75 0 0 1 0 1.5h-1.5a.75.75 0 0 1 0-1.5zM4.282 13.282a.75.75 0 0 1 1.06-1.06l1.061 1.06a.75.75 0 0 1-1.06 1.06l-1.061-1.06zm9.314-8.482a.75.75 0 0 1 1.06 0l1.06 1.06a.75.75 0 0 1-1.06 1.06l-1.06-1.06a.75.75 0 0 1 0-1.06z" />
        </svg>
      ) : (
        /* Moon icon — switch to dark */
        <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
          <path fillRule="evenodd" d="M7.455 2.004a.75.75 0 0 1 .26.77 7 7 0 0 0 9.958 7.967.75.75 0 0 1 1.067.853A8.5 8.5 0 1 1 6.647 1.921a.75.75 0 0 1 .808.083z" clipRule="evenodd" />
        </svg>
      )}
    </button>
  )
}
