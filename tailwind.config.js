/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        primary: {
          DEFAULT: '#8C7D6B',
          light: '#A9927D',
          dark: '#756755',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          muted: '#FAF8F5',
          card: '#FFFFFF',
        },
        text: {
          primary: '#3D342B',
          secondary: '#8A8175',
          muted: '#A8A19A',
        },
      },
    },
  },
  plugins: [],
}
