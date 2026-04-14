import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#0a0a0a",
          deep: "#050014",
          card: "#120822",
        },
        neon: {
          pink: "#FF2D78",
          blue: "#00D4FF",
          green: "#39FF14",
          gold: "#FFB800",
          purple: "#B14EFF",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Bungee", "sans-serif"],
        body: ["var(--font-body)", "Inter", "sans-serif"],
      },
      boxShadow: {
        "glow-pink": "0 0 20px rgba(255,45,120,0.6), 0 0 40px rgba(255,45,120,0.3)",
        "glow-blue": "0 0 20px rgba(0,212,255,0.6), 0 0 40px rgba(0,212,255,0.3)",
        "glow-green": "0 0 20px rgba(57,255,20,0.6), 0 0 40px rgba(57,255,20,0.3)",
        "glow-gold": "0 0 20px rgba(255,184,0,0.6), 0 0 40px rgba(255,184,0,0.3)",
        "glow-purple": "0 0 20px rgba(177,78,255,0.6), 0 0 40px rgba(177,78,255,0.3)",
      },
      animation: {
        "pulse-glow": "pulseGlow 2s ease-in-out infinite",
        "float": "float 6s ease-in-out infinite",
        "shake": "shake 0.4s ease-in-out",
        "slot": "slot 0.6s steps(12, end)",
        "drip": "drip 1.5s ease-in forwards",
        "spotlight": "spotlight 0.8s ease-out forwards",
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { filter: "drop-shadow(0 0 12px currentColor)" },
          "50%": { filter: "drop-shadow(0 0 28px currentColor)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0) translateX(0)" },
          "50%": { transform: "translateY(-30px) translateX(10px)" },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "20%": { transform: "translateX(-12px)" },
          "40%": { transform: "translateX(12px)" },
          "60%": { transform: "translateX(-8px)" },
          "80%": { transform: "translateX(8px)" },
        },
        slot: {
          from: { transform: "translateY(-100%)" },
          to: { transform: "translateY(0)" },
        },
        drip: {
          "0%": { transform: "translateY(-20px) scaleY(0)", opacity: "0" },
          "30%": { opacity: "1" },
          "100%": { transform: "translateY(120px) scaleY(1)", opacity: "0" },
        },
        spotlight: {
          from: { transform: "scale(0.3) rotate(-15deg)", opacity: "0" },
          to: { transform: "scale(1) rotate(0)", opacity: "1" },
        },
      },
      backgroundImage: {
        "neon-gradient":
          "linear-gradient(135deg, #FF2D78 0%, #B14EFF 50%, #00D4FF 100%)",
        "party-gradient":
          "radial-gradient(ellipse at top, #1a0933 0%, #0a0a0a 60%, #000 100%)",
      },
    },
  },
  plugins: [],
};

export default config;
