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
        porcelain: '#F2EFE8',
        terracotta: '#E35336',
        'terracotta-dark': '#C8442B',
        sienna: '#A0522D',
        espresso: '#29251F',
        warmsoft: '#F5F5DC',
        warmborder: '#E8E1D6',
      },
    },
  },
  plugins: [],
};
