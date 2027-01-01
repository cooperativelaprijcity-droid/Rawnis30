import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // أسطح بيضاء ومحايدة نظيفة (#FFFFFF)
        sand: {
          50: "#FFFFFF",
          100: "#F6F7F8",
          200: "#E4E7EA",
          300: "#C9CFD6",
        },
        // نصوص عالية التباين للوضوح على الخلفية البيضاء
        ink: {
          DEFAULT: "#14171A",
          muted: "#4A525A",
          soft: "#66707A",
        },
        // اللون الأساسي للعلامة: الأحمر (#E10600)
        clay: {
          DEFAULT: "#E10600",
          dark: "#B80500",
          light: "#FDECEA",
        },
        // اللون الثانوي للعلامة: الأخضر (#0B8F3B)
        olive: {
          DEFAULT: "#0B8F3B",
          dark: "#08722F",
          light: "#E7F6EC",
        },
        // لون التمييز الذهبي (#D4AF37)
        gold: {
          DEFAULT: "#D4AF37",
          dark: "#9A7A14",
          light: "#FBF5E1",
        },
      },
      fontFamily: {
        sans: ["var(--font-ibm-arabic)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(20, 23, 26, 0.05), 0 10px 26px -14px rgba(20, 23, 26, 0.14)",
      },
    },
  },
  plugins: [],
};

export default config;
