import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        sand: {
          50: "#FAF7F2",
          100: "#F3EDE4",
          200: "#E6DCCD",
          300: "#D4C5AF",
        },
        ink: {
          DEFAULT: "#1F2421",
          muted: "#58605B",
          soft: "#767E79",
        },
        clay: {
          DEFAULT: "#B45333",
          dark: "#964024",
          light: "#F5E5DE",
        },
        olive: {
          DEFAULT: "#3F5A4A",
          light: "#E6EFEA",
        },
      },
      fontFamily: {
        sans: ["var(--font-ibm-arabic)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(31, 36, 33, 0.04), 0 8px 24px -12px rgba(31, 36, 33, 0.12)",
      },
    },
  },
  plugins: [],
};

export default config;
