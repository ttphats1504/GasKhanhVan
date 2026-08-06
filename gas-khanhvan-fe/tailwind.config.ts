import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

/**
 * Creative Ecom Design System — Gas Khánh Vân
 * Colors & fonts change here → entire UI follows.
 */
const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/layouts/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: "1rem",
        sm: "1.25rem",
        md: "1.5rem",
        lg: "2rem",
        xl: "3rem",
        "2xl": "5rem",
      },
      screens: {
        "2xl": "1440px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        brand: {
          DEFAULT: "hsl(var(--brand))",
          foreground: "hsl(var(--brand-foreground))",
          soft: "hsl(var(--brand-soft))",
          muted: "hsl(var(--brand-muted))",
          50: "#fff8f1",
          100: "#ffedd5",
          200: "#fed7aa",
          300: "#fdba74",
          400: "#fb923c",
          500: "#f97316",
          600: "#ea580c",
          700: "#c2410c",
          800: "#9a3412",
          900: "#7c2d12",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
          soft: "hsl(var(--accent-soft))",
          50: "#fffbeb",
          100: "#fef3c7",
          200: "#fde68a",
          300: "#fcd34d",
          400: "#fbbf24",
          500: "#f59e0b",
          600: "#d97706",
        },
        fire: {
          DEFAULT: "hsl(var(--fire))",
          foreground: "hsl(var(--fire-foreground))",
          soft: "hsl(var(--fire-soft))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
      },
      fontSize: {
        "display-xl": [
          "clamp(2.25rem, 1.5rem + 2.5vw, 3.5rem)",
          { lineHeight: "1.1", letterSpacing: "-0.03em", fontWeight: "800" },
        ],
        "display-lg": [
          "clamp(1.875rem, 1.35rem + 1.8vw, 2.75rem)",
          { lineHeight: "1.15", letterSpacing: "-0.025em", fontWeight: "800" },
        ],
        "display-md": [
          "clamp(1.5rem, 1.2rem + 1.2vw, 2.125rem)",
          { lineHeight: "1.2", letterSpacing: "-0.02em", fontWeight: "800" },
        ],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xl: "calc(var(--radius) + 4px)",
        "2xl": "calc(var(--radius) + 8px)",
        "3xl": "calc(var(--radius) + 16px)",
      },
      boxShadow: {
        soft: "0 2px 8px rgba(15,23,42,.06), 0 1px 2px rgba(15,23,42,.04)",
        lift: "0 12px 32px rgba(15,23,42,.1), 0 4px 12px rgba(15,23,42,.05)",
        brand: "0 10px 28px rgba(234,88,12,.28), 0 4px 12px rgba(234,88,12,.14)",
        "brand-lg":
          "0 16px 40px rgba(234,88,12,.32), 0 6px 16px rgba(234,88,12,.16)",
        fire: "0 10px 28px rgba(220,38,38,.28)",
        glow: "0 0 0 1px rgba(249,115,22,.15), 0 8px 24px rgba(249,115,22,.2)",
      },
      backgroundImage: {
        "gradient-brand":
          "linear-gradient(135deg, #c2410c 0%, #ea580c 40%, #f59e0b 100%)",
        "gradient-brand-soft":
          "linear-gradient(180deg, #fff7ed 0%, #ffffff 100%)",
        "gradient-fire":
          "linear-gradient(135deg, #dc2626 0%, #ef4444 50%, #f97316 100%)",
        "gradient-nav":
          "linear-gradient(90deg, #c2410c 0%, #ea580c 35%, #f59e0b 100%)",
        "gradient-hero":
          "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(249,115,22,.18), transparent), linear-gradient(180deg, #fffaf5 0%, #ffffff 100%)",
        "gradient-shine":
          "linear-gradient(105deg, transparent 40%, rgba(255,255,255,.45) 50%, transparent 60%)",
        "gradient-mesh":
          "radial-gradient(at 20% 20%, rgba(251,146,60,.15) 0, transparent 50%), radial-gradient(at 80% 10%, rgba(245,158,11,.12) 0, transparent 45%), radial-gradient(at 60% 80%, rgba(234,88,12,.08) 0, transparent 50%)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        shimmer: {
          "0%": { backgroundPosition: "200% center" },
          "100%": { backgroundPosition: "-200% center" },
        },
        "shine-sweep": {
          "0%": { transform: "translateX(-120%) skewX(-20deg)" },
          "100%": { transform: "translateX(220%) skewX(-20deg)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: ".85", transform: "scale(1.04)" },
        },
        "gradient-x": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        "fade-up": {
          "0%": {
            opacity: "0",
            transform: "translate3d(0, var(--fade-y, 10px), 0)",
          },
          "100%": {
            opacity: "1",
            transform: "translate3d(0, 0, 0)",
          },
        },
        "pop-in": {
          "0%": {
            opacity: "0",
            transform: "scale(0.72)",
          },
          "70%": {
            opacity: "1",
            transform: "scale(1.06)",
          },
          "100%": {
            opacity: "1",
            transform: "scale(1)",
          },
        },
        "ring-glow": {
          "0%, 100%": {
            boxShadow: "0 0 0 0 rgba(249, 115, 22, 0)",
          },
          "50%": {
            boxShadow: "0 0 0 6px rgba(249, 115, 22, 0.18)",
          },
        },
        "badge-shimmer": {
          "0%": { backgroundPosition: "0% 50%" },
          "100%": { backgroundPosition: "200% 50%" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        shimmer: "shimmer 3s linear infinite",
        "shine-sweep": "shine-sweep 1s ease forwards",
        float: "float 5s ease-in-out infinite",
        "pulse-soft": "pulse-soft 2s ease-in-out infinite",
        "gradient-x": "gradient-x 4s ease infinite",
        "fade-up": "fade-up 0.35s cubic-bezier(0.22, 1, 0.36, 1) both",
        "pop-in": "pop-in 0.42s cubic-bezier(0.34, 1.4, 0.64, 1) both",
        "ring-glow": "ring-glow 2.2s ease-in-out infinite",
        "badge-shimmer": "badge-shimmer 2.8s linear infinite",
      },
      transitionTimingFunction: {
        spring: "cubic-bezier(0.34, 1.56, 0.64, 1)",
        out: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      maxWidth: {
        site: "1440px",
      },
      spacing: {
        18: "4.5rem",
        22: "5.5rem",
      },
    },
  },
  plugins: [animate],
};

export default config;

