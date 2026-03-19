/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class', // Enables dark mode based on the 'dark' class on the HTML tag
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#2F9F8F",
        secondary: "#5FBFB2",
      }
    },
  },
  plugins: [],
}