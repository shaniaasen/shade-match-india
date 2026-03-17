import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        sand: {
          50: "#fffaf2",
          100: "#fef3df",
          200: "#fbe2b8"
        },
        blush: {
          50: "#fff6f8",
          100: "#fdecef",
          200: "#f7d6df"
        },
        mauve: {
          100: "#f2e9ef",
          200: "#e4d4df",
          500: "#9b6f84"
        },
        berry: {
          500: "#b45473",
          600: "#9a4260"
        },
        cocoa: {
          600: "#7d4e33",
          700: "#663c2a",
          900: "#2e1d14"
        },
        roseclay: {
          100: "#f6ebe8",
          300: "#d4a39a",
          500: "#b97567"
        }
      },
      boxShadow: {
        glow: "0 10px 30px rgba(102, 60, 42, 0.12)",
        petal: "0 16px 36px rgba(180, 84, 115, 0.14)"
      }
    }
  },
  plugins: []
};

export default config;
