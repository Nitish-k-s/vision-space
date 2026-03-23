/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        primary: {
          DEFAULT: '#7C5CFF',
          light: '#9F7AEA',
          dark: '#6344E0',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          muted: '#F7F7FB',
        },
        text: {
          primary: '#0F0F1A',
          secondary: '#5A5A6A',
        },
      },
    },
  },
  plugins: [],
}
