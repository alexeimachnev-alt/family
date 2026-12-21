import type { Config } from 'tailwindcss';
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        milk: '#FAF9F6', cream: '#F4F0EA', card: '#FFFFFF', beige: '#EEE8DF',
        rose: { DEFAULT: '#DDA8B2', soft: '#F2DDE2', deep: '#C88A94' },
        champagne: '#D6C1A1', graphite: '#353535', 'light-gray': '#E8E6E2',
        dark: { bg: '#171719', card: '#242428', text: '#F5F2EE' },
      },
      fontFamily: { sans: ['Inter', 'Manrope', 'system-ui', 'sans-serif'], display: ['Manrope', 'Inter', 'sans-serif'] },
      boxShadow: { soft: '0 4px 24px -8px rgba(53, 53, 53, 0.08)', card: '0 2px 12px -4px rgba(53, 53, 53, 0.06)', float: '0 12px 40px -12px rgba(53, 53, 53, 0.12)', rose: '0 8px 24px -8px rgba(221, 168, 178, 0.4)' },
      borderRadius: { '4xl': '2rem', '5xl': '2.5rem' },
    },
  },
  plugins: [],
} satisfies Config;