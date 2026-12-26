import type { Config } from "tailwindcss"

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "#0047AB",
          "primary-hover": "#003A8C",
          "primary-light": "#0755BD",
          dark: "#0E2B59",
          deep: "#091D3E",
          mid: "#2F70C9",
          soft: "#EAF2FF",
          pale: "#F4F8FF",
          ink: "#182844",
          muted: "#78869B",
          line: "#E7ECF4",
          warm: "#F3B76A",
          deal: "#D93048",
          "deal-dark": "#C7253D",
          stock: "#3C9C73",
        },
      },
      fontFamily: {
        sans: ["Modam", "Vazirmatn", "Tahoma", "Arial", "sans-serif"],
      },
      borderRadius: {
        brand: "20px",
        card: "16px",
      },
      boxShadow: {
        brand: "0 14px 38px rgba(19, 47, 88, 0.07)",
        "brand-lg": "0 20px 45px rgba(0, 71, 171, 0.16)",
        "brand-btn": "0 6px 15px rgba(0, 71, 171, 0.18)",
        "mega": "0 24px 55px rgba(12, 37, 78, 0.18)",
      },
      maxWidth: {
        site: "1240px",
        app: "480px",
      },
    },
  },
  plugins: [],
}

export default config
