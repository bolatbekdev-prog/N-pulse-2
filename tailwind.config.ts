import type { Config } from "tailwindcss";

/**
 * N-pulse dizayn tizimi.
 * Konsepsiya: Qora (fon) + Jigarrang (aksent/neon) + Oq-kulrang (matn).
 * Premium, minimalistik, "Dark" uslub.
 */
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Asosiy qora fon qatlamlari (eng to'qdan ochroqgacha)
        ink: {
          900: "#070605", // eng chuqur fon
          800: "#0c0a08", // sahifa foni
          700: "#121009", // kartalar foni
          600: "#1a1610", // chegaralar / hover
        },
        // Jigarrang aksent palitrasi (neon porlash uchun)
        brown: {
          50: "#f7efe3",
          100: "#ecd9bd",
          200: "#d9b483",
          300: "#c8923f", // asosiy neon jigarrang (accent)
          400: "#a9742c",
          500: "#7a5320",
          600: "#4a3115",
          700: "#2a1d12",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      boxShadow: {
        // Neon jigarrang porlash effektlari
        glow: "0 0 20px -2px rgba(200,146,63,0.45), 0 0 6px -1px rgba(200,146,63,0.6)",
        "glow-sm": "0 0 12px -3px rgba(200,146,63,0.4)",
        "glow-lg": "0 0 45px -5px rgba(200,146,63,0.5)",
        card: "0 8px 30px -12px rgba(0,0,0,0.8)",
      },
      backgroundImage: {
        "brown-grad": "linear-gradient(135deg, #c8923f 0%, #7a5320 100%)",
        "ink-grad": "radial-gradient(120% 120% at 50% 0%, #1a1610 0%, #0c0a08 55%, #070605 100%)",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slide-up": {
          "0%": { opacity: "0", transform: "translateY(100%)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 14px -4px rgba(200,146,63,0.4)" },
          "50%": { boxShadow: "0 0 28px -2px rgba(200,146,63,0.75)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.6s ease-out both",
        "slide-up": "slide-up 0.45s cubic-bezier(0.22,1,0.36,1) both",
        "pulse-glow": "pulseGlow 2.8s ease-in-out infinite",
        shimmer: "shimmer 2.5s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
