/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        gold: {
          DEFAULT: "#C6A15B",
          muted: "#D5B374",
          light: "#E8D5AC",
          dark: "#9A7938",
        },
        bronze: {
          DEFAULT: "#795020",
          dark: "#5C3C16",
        },
        ivory: "#FAF7F2",
        charcoal: {
          DEFAULT: "#171717",
          light: "#242424",
          muted: "#3A3A3A",
        },
        beige: "#EDE5D8",
      },
      fontFamily: {
        heading: ["'Playfair Display'", "Georgia", "serif"],
        body: ["'Inter'", "system-ui", "sans-serif"],
      },
      boxShadow: {
        luxury: "0 16px 42px -12px rgba(23, 23, 23, 0.12)",
        gold: "0 10px 30px -10px rgba(198, 161, 91, 0.4)",
      },
    },
  },
  plugins: [],
};
