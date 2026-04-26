import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: '#0e0e18',
          raised: '#13131f',
          border: '#1e1e2e',
          muted:  '#1a1a2a',
        },
      },
      backgroundImage: {
        'grid-indigo': "radial-gradient(circle, #6366f1 1px, transparent 1px)",
      },
      backgroundSize: {
        'grid-28': '28px 28px',
      },
      animation: {
        'fade-up': 'fadeUp 0.35s ease-out forwards',
        'ping-slow': 'ping 2s cubic-bezier(0,0,0.2,1) infinite',
      },
      keyframes: {
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}

export default config
