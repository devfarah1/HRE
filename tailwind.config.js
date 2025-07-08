/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#1a5f7a',
          light: '#2d8bab',
          dark: '#134857'
        }
      }
    },
  },
  plugins: [],
};