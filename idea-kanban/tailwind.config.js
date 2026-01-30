/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        neon: {
          cyan: '#00ffff',
          purple: '#ff00ff',
          teal: '#00ffaa',
        }
      }
    },
  },
  plugins: [],
}
