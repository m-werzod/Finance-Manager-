'use client'

import { useEffect } from 'react'

export default function DashboardError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => { console.error(error) }, [error])
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-8">
      <div className="text-center max-w-sm animate-fade-up">
        <div className="w-14 h-14 rounded-2xl bg-red-500/15 border border-red-500/20 flex items-center justify-center mx-auto mb-5">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-6 h-6 text-red-400">
            <path d="M12 9v4m0 4h.01M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          </svg>
        </div>
        <h2 className="text-base font-bold text-white mb-2">Something went wrong</h2>
        <p className="text-xs text-slate-500 mb-6 leading-relaxed">{error.message ?? 'An unexpected error occurred.'}</p>
        <div className="flex gap-3 justify-center">
          <button onClick={reset}
            className="px-5 py-2.5 bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-400 border border-indigo-500/25 rounded-xl text-xs font-semibold transition-colors">
            Try again
          </button>
          <a href="/dashboard"
            className="px-5 py-2.5 bg-[#1a1a2a] hover:bg-[#2a2a3a] text-slate-400 border border-[#1a1a2a] rounded-xl text-xs font-semibold transition-colors">
            Back to Overview
          </a>
        </div>
      </div>
    </div>
  )
}
