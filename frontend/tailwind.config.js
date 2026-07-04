/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: "#1b3a2f",
          dark: "#142c24",
          light: "#2c5544",
        },
        gold: {
          DEFAULT: "#c19a4b",
          dark: "#a07e36",
        },
        cream: "#fbf9f4",
        ink: "#1a1f1c",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
