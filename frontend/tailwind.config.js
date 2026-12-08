/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          'SF Pro Display',
          'SF Pro Text',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
      colors: {
        terracotta: '#E35336',
        beige: '#F5F5DC',
        sandy: '#F4A460',
        sienna: '#A0522D',
        espresso: '#191714',
        darksurface: '#29251F',
        ivory: '#FAF8F3',
        warmgray: '#6B6259',
      },
      boxShadow: {
        'glass-light':
          '0 18px 42px -18px rgba(25, 23, 20, 0.14), 0 4px 12px -4px rgba(160, 82, 45, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.92)',
        'glass-elevated':
          '0 28px 60px -20px rgba(25, 23, 20, 0.18), 0 8px 20px -6px rgba(160, 82, 45, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.95)',
        'glass-dark':
          '0 24px 54px -18px rgba(25, 23, 20, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.14)',
      },
    },
  },
  plugins: [],
};
