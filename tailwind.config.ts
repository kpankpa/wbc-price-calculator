import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: "#F47A1F",
          orangeDark: "#D9650A",
          orangeLight: "#FFF1E6",
          black: "#1A1A1A",
          gray: "#F7F7F5",
          line: "#EAEAEA"
        }
      },
      boxShadow: {
        soft: "0 2px 12px rgba(0,0,0,0.06)"
      }
    }
  },
  plugins: []
};
export default config;
