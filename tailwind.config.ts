import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        milk: '#FAF9F6',
        cream: '#F4F0EA',
        card: '#FFFFFF',
        beige: '#EEE8DF',
        rose: {
          DEFAULT: '#DDA8B2',
          soft: '#F2DDE2',
          deep: '#C88A94',
        },
        champagne: '#D6C1A1',
        graphite: '#353535',
        'light-gray': '#E8E6E2',
        dark: {
          bg: '#171719',
          card: '#242428',
          text: '#F5F2EE',
        },
        canvas: 'rgb(var(--color-bg-rgb) / <alpha-value>)',
        'canvas-soft': 'rgb(var(--color-bg-soft-rgb) / <alpha-value>)',
        surface: 'rgb(var(--color-card-rgb) / <alpha-value>)',
        'surface-muted': 'rgb(var(--color-card-muted-rgb) / <alpha-value>)',
        line: 'rgb(var(--color-border-rgb) / <alpha-value>)',
        'ink-primary': 'rgb(var(--color-text-rgb) / <alpha-value>)',
        'ink-secondary': 'rgb(var(--color-text-secondary-rgb) / <alpha-value>)',
        'ink-muted': 'rgb(var(--color-text-muted-rgb) / <alpha-value>)',
        accent: {
          DEFAULT: 'rgb(var(--color-accent-rgb) / <alpha-value>)',
          soft: 'rgb(var(--color-accent-soft-rgb) / <alpha-value>)',
          deep: 'rgb(var(--color-accent-deep-rgb) / <alpha-value>)',
          text: 'rgb(var(--color-accent-text-rgb) / <alpha-value>)',
        },
      },
      height: {
        13: '3.25rem',
      },
      fontFamily: {
        sans: ['Inter', 'Manrope', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Manrope', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: 'var(--shadow-soft)',
        card: 'var(--shadow-card)',
        float: 'var(--shadow-float)',
        rose: 'var(--shadow-accent)',
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },
      keyframes: {
        heartbeat: {
          '0%, 100%': { transform: 'scale(1)' },
          '15%': { transform: 'scale(1.12)' },
          '30%': { transform: 'scale(1)' },
          '45%': { transform: 'scale(1.08)' },
        },
      },
      animation: {
        heartbeat: 'heartbeat 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
} satisfies Config;
