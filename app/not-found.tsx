import Link from 'next/link'

export default function NotFound() {
  return (
    <html lang="en">
      <body style={{ background: '#090912', color: '#e2e8f0', fontFamily: 'system-ui, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', margin: 0 }}>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontSize: '5rem', fontWeight: 900, color: '#1a1a2a', margin: 0 }}>404</p>
          <h2 style={{ color: '#fff', marginTop: '1rem' }}>Page not found</h2>
          <a href="/dashboard" style={{ display: 'inline-block', marginTop: '1.5rem', padding: '0.6rem 1.5rem', background: 'rgba(99,102,241,0.15)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.25)', borderRadius: '0.75rem', textDecoration: 'none', fontSize: '0.8rem', fontWeight: 600 }}>
            Go to Dashboard
          </a>
        </div>
      </body>
    </html>
  )
}
