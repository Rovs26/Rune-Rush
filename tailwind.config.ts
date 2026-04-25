import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#050814',
        storm: '#0d1b2d',
        mist: '#d8e5f2',
        ember: '#f28f3b',
        rune: '#6fe4cf',
        gold: '#e7c76b',
      },
      boxShadow: {
        aura: '0 24px 80px rgba(10, 18, 32, 0.45)',
      },
      backgroundImage: {
        'hero-glow':
          'radial-gradient(circle at top, rgba(111, 228, 207, 0.20), transparent 34%), radial-gradient(circle at 80% 20%, rgba(242, 143, 59, 0.14), transparent 26%)',
      },
    },
  },
  plugins: [],
} satisfies Config
