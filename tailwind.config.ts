import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#030712",
        night: "#07111f",
        panel: "rgba(8, 18, 32, 0.72)",
        line: "rgba(148, 163, 184, 0.18)",
        neon: "#42d66b",
        mint: "#8ff5a4",
        danger: "#ff5a66"
      },
      boxShadow: {
        glow: "0 0 28px rgba(66, 214, 107, 0.28)",
        panel: "0 20px 70px rgba(0, 0, 0, 0.34)"
      },
      fontFamily: {
        sans: ["var(--font-arabic)", "Tahoma", "Arial", "sans-serif"]
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-14px)" }
        },
        ticker: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(48px)" }
        },
        pulseLine: {
          "0%, 100%": { opacity: "0.25" },
          "50%": { opacity: "0.85" }
        }
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        ticker: "ticker 14s linear infinite",
        pulseLine: "pulseLine 3s ease-in-out infinite"
      }
    }
  },
  plugins: []
};

export default config;
