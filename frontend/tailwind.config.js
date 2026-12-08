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
        canvas: '#090A0D',
        surface: '#12141A',
        primary: '#D9A441',
        accent: '#E5C17B',
        jade: '#34D399',
        ink: '#F6F4EF',
        muted: '#A1A1AA',
      },
      boxShadow: {
        glass: '0 24px 60px -18px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.16)',
        'glass-sm': '0 12px 32px -12px rgba(0, 0, 0, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.13)',
      },
    },
  },
  plugins: [],
};
