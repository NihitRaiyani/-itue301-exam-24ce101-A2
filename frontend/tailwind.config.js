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
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
      colors: {
        canvas: '#080D18',
        surface: '#101827',
        primary: '#6366F1',
        accent: '#22D3EE',
        ink: '#F8FAFC',
        muted: '#94A3B8',
      },
      boxShadow: {
        glass: '0 20px 50px -15px rgba(2, 6, 23, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.14)',
        'glass-sm': '0 10px 30px -10px rgba(2, 6, 23, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.12)',
      },
    },
  },
  plugins: [],
};
