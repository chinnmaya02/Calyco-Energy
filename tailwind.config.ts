import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx,mdx}",
    "./src/components/**/*.{ts,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Core surfaces
        void: "#05070A",
        surface: "#0D1117",
        "surface-2": "#11161F",
        line: "rgba(255,255,255,0.08)",
        // Accents
        pulse: "#00E5FF", // primary cyan
        ion: "#00FFA3", // green energy
        volt: "#4D7CFE", // electric blue
        mist: "#B8FFF9", // pale glow
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-inter)", "sans-serif"],
      },
      letterSpacing: {
        tightest: "-0.05em",
      },
      maxWidth: {
        container: "1400px",
      },
      backgroundImage: {
        "grid-faint":
          "linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
        "radial-pulse":
          "radial-gradient(circle at 50% 0%, rgba(0,229,255,0.18), transparent 60%)",
      },
      boxShadow: {
        glow: "0 0 40px -8px rgba(0,229,255,0.35)",
        "glow-ion": "0 0 40px -8px rgba(0,255,163,0.35)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-line": {
          "0%,100%": { opacity: "0.3" },
          "50%": { opacity: "1" },
        },
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.8s cubic-bezier(0.16,1,0.3,1) forwards",
        "pulse-line": "pulse-line 3s ease-in-out infinite",
        float: "float 6s ease-in-out infinite",
        shimmer: "shimmer 2.5s infinite",
      },
    },
  },
  plugins: [],
};

export default config;
