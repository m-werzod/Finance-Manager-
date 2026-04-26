import Link from 'next/link'

export default function DashboardNotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-8">
      <div className="text-center max-w-sm animate-fade-up">
        <p className="text-7xl font-black text-[#1a1a2a] mb-4 select-none">404</p>
        <h2 className="text-base font-bold text-white mb-2">Page not found</h2>
        <p className="text-xs text-slate-600 mb-6">This page doesn't exist in the dashboard.</p>
        <Link href="/dashboard"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-400 border border-indigo-500/25 rounded-xl text-xs font-semibold transition-colors">
          ← Back to Overview
        </Link>
      </div>
    </div>
  )
}
