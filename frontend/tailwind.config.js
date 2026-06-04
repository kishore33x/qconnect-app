/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        hospital: {
          50: '#eff8ff',
          100: '#dbeeff',
          200: '#b8dcff',
          300: '#84c5ff',
          400: '#4da6ff',
          500: '#1f87ff',
          600: '#0f6feb',
          700: '#0c56b5',
          800: '#0f478f',
          900: '#103d75',
        },
      },
      boxShadow: {
        soft: '0 20px 60px rgba(15, 23, 42, 0.10)',
      },
      backgroundImage: {
        'hero-radial': 'radial-gradient(circle at top left, rgba(31, 135, 255, 0.16), transparent 40%), radial-gradient(circle at top right, rgba(15, 111, 235, 0.14), transparent 35%), linear-gradient(180deg, rgba(255,255,255,0.95), rgba(241,245,249,0.9))',
      },
    },
  },
  plugins: [],
};
