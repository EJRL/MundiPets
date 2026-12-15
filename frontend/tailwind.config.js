/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primario: '#3b82f6',
        secundario: '#1e40af',
        acento: '#f59e0b',
      }
    },
  },
  plugins: [],
}