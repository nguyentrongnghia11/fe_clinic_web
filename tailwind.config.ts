// tailwind.config.ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/modules/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/common/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      /* ---------- BREAKPOINTS ---------- */
      screens: {
        "xl-custom": "1001px",
      },

      /* ---------- COLOR PALETTE ---------- */
      colors: {
        /* Primary green spectrum */
        primary: {
          50:  "#f0fdf4",
          100: "#dcfce7",
          200: "#bbf7d0",
          300: "#86efac",
          400: "#4ade80",
          500: "#22c55e",
          600: "#16a34a",
          700: "#15803d",
          800: "#166534",
          900: "#14532d",
          950: "#052e16",
        },
        /* Brand green - main accent */
        brand: "#28a745",
        /* Neutral grays */
        neutral: {
          50:  "#fafafa",
          100: "#f4f4f5",
          200: "#e4e4e7",
          300: "#d4d4d8",
          400: "#a1a1aa",
          500: "#71717a",
          600: "#52525b",
          700: "#3f3f46",
          800: "#27272a",
          900: "#18181b",
          950: "#09090b",
        },
        /* Semantic colors */
        success:  "#10b981",
        warning:  "#f59e0b",
        danger:   "#ef4444",
        info:     "#15803D",
        /* Legacy aliases */
        secondary:"#dcfce7",
        accent:   "#4ade80",
        dark:     "#18181b",
        light:    "#71717a",

        /* ---------- MODERN LUXURY PALETTE ---------- */
        /* Warm Gold - premium accent */
        gold: {
          50:  "#fdf9f0",
          100: "#faf0d4",
          200: "#f5dca8",
          300: "#efc47a",
          400: "#e8a84e",
          500: "#d4942a",
          600: "#c9a84c",  // main gold
          700: "#a87c38",
          800: "#8a6330",
          900: "#72512d",
        },
        /* Deep Charcoal - sophisticated dark */
        charcoal: {
          50:  "#f6f6f7",
          100: "#e5e5e6",
          200: "#ccccc8",
          300: "#a3a39f",
          400: "#727472",
          500: "#4a4a4a",
          600: "#3d3d3d",
          700: "#2e2e2e",
          800: "#1f1f1f",
          900: "#1a1a2e",  // main charcoal
          950: "#0f0f1a",
        },
        /* Cream - warm white backgrounds */
        cream: {
          50:  "#ffffff",
          100: "#fefdfb",
          200: "#fdf9f3",
          300: "#faf5eb",
          400: "#f5eddf",
          500: "#efe3d1",
        },
      },

      /* ---------- SHADOWS ---------- */
      boxShadow: {
        "soft":       "0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)",
        "card":       "0 0 0 1px rgba(0,0,0,0.03), 0 2px 4px rgba(0,0,0,0.05), 0 12px 24px rgba(0,0,0,0.05)",
        "lift":       "0 10px 40px -10px rgba(21, 128, 61, 0.25)",
        "navy":       "0 4px 20px -4px rgba(21, 128, 61, 0.35)",
        /* ---------- LUXURY SHADOWS ---------- */
        "luxury":     "0 20px 60px -12px rgba(0, 0, 0, 0.12), 0 8px 24px -8px rgba(0, 0, 0, 0.08)",
        "soft-lg":    "0 10px 40px -10px rgba(0, 0, 0, 0.1)",
        "gold-glow":  "0 0 30px -5px rgba(201, 168, 76, 0.4)",
        "inner-soft": "inset 0 2px 4px 0 rgba(0, 0, 0, 0.05)",
      },

      /* ---------- BORDER RADIUS ---------- */
      borderRadius: {
        "xl2": "1rem",
        "xl3": "1.5rem",
        "4xl": "2rem",
      },

      /* ---------- TYPOGRAPHY ---------- */
      fontFamily: {
        sans: ["var(--font-sans)", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        jakarta: ["var(--font-sans)", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
      },
      fontSize: {
        "2xs": ["0.625rem", { lineHeight: "0.875rem" }],
        "xs-sm": ["0.75rem", { lineHeight: "1rem" }],
      },

      /* ---------- SPACING ---------- */
      spacing: {
        "18": "4.5rem",
        "22": "5.5rem",
        "88": "22rem",
        "100": "25rem",
        "120": "30rem",
      },

      /* ---------- ANIMATION KEYFRAMES ---------- */
      animation: {
        "fade-in":      "fadeIn 0.4s ease-out forwards",
        "slide-up":     "slideUp 0.4s ease-out forwards",
        "slide-down":   "slideDown 0.3s ease-out forwards",
        "scale-in":     "scaleIn 0.3s ease-out forwards",
        "spin-slow":    "spin 20s linear infinite",
        "pulse-soft":   "pulseSoft 2s ease-in-out infinite",
        "pulse-slow":   "pulseSlow 4s ease-in-out infinite",
        "hero-pan":     "heroPan 14s ease-in-out infinite alternate",
        "shake-wiggle": "shakeWiggle 2.2s infinite ease-in-out",
        /* ---------- LUXURY ANIMATIONS ---------- */
        "float":        "float 6s ease-in-out infinite",
        "shimmer":      "shimmer 2s linear infinite",
        "counter":      "counter 2s ease-out forwards",
      },
      keyframes: {
        fadeIn: {
          "0%":   { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%":   { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideDown: {
          "0%":   { opacity: "0", transform: "translateY(-16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        scaleIn: {
          "0%":   { opacity: "0", transform: "scale(0.95)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "1" },
          "50%":      { opacity: "0.6" },
        },
        pulseSlow: {
          "0%, 100%": { opacity: "0.2", transform: "scale(1)" },
          "50%":      { opacity: "0.35", transform: "scale(1.05)" },
        },
        heroPan: {
          "0%":       { transform: "scale(1.08) translateX(-1.5%)" },
          "100%":     { transform: "scale(1.08) translateX(1.5%)" },
        },
        shakeWiggle: {
          "0%, 100%": { transform: "rotate(0deg) scale(1)" },
          "10%":      { transform: "rotate(-12deg) scale(1.08)" },
          "20%":      { transform: "rotate(12deg) scale(1.08)" },
          "30%":      { transform: "rotate(-10deg) scale(1.08)" },
          "40%":      { transform: "rotate(10deg) scale(1.08)" },
          "50%":      { transform: "rotate(-6deg) scale(1.04)" },
          "60%":      { transform: "rotate(6deg) scale(1.04)" },
          "70%":      { transform: "rotate(0deg) scale(1)" },
        },
        /* ---------- LUXURY KEYFRAMES ---------- */
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%":      { transform: "translateY(-10px)" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        counter: {
          "0%":   { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },

      /* ---------- BACKGROUND GRADIENTS ---------- */
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gold-gradient": "linear-gradient(135deg, #c9a84c 0%, #e8a84e 50%, #c9a84c 100%)",
        "charcoal-gradient": "linear-gradient(180deg, #1a1a2e 0%, #2e2e2e 100%)",
        "cream-gradient": "linear-gradient(180deg, #faf5eb 0%, #fdf9f3 100%)",
        "hero-gradient": "linear-gradient(135deg, rgba(26,26,46,0.9) 0%, rgba(26,26,46,0.6) 50%, rgba(26,26,46,0.3) 100%)",
        "shimmer-gradient": "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.4) 50%, transparent 100%)",
      },

      /* ---------- TRANSITION ---------- */
      transitionTimingFunction: {
        "bounce-in": "cubic-bezier(0.68, -0.55, 0.265, 1.55)",
        "smooth": "cubic-bezier(0.4, 0, 0.2, 1)",
      },
      transitionDuration: {
        "400": "400ms",
        "600": "600ms",
        "800": "800ms",
      },
    },
  },
  plugins: [],
};

export default config;
