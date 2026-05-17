import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        emeraldBrand: "#059669",
        forest: "#022c22",
      },
      boxShadow: {
        glass: "0 8px 30px rgba(5,150,105,0.22)",
      }
    }
  },
  plugins: []
};

export default config;
