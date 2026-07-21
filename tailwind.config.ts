import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        base: { DEFAULT: "#F6F7F9", dark: "#0B0F14" },
        panel: { DEFAULT: "#FFFFFF", dark: "#111823" },
        line: { DEFAULT: "#E4E7EC", dark: "#1E2937" },
        inkc: { DEFAULT: "#101828", soft: "#475467", faint: "#98A2B3" },
        signal: { DEFAULT: "#E8A33D", dark: "#C9882A", tint: "#FBF1DF" },
        pulse: { DEFAULT: "#38BDF8" }
      },
      fontFamily: {
        display: ["Space Grotesk", "sans-serif"],
        body: ["Inter", "sans-serif"]
      }
    }
  },
  plugins: []
};
export default config;
