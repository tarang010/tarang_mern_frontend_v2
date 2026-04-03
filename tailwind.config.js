/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // All colors read from CSS variables so dark/light theme works globally
        bg:      "var(--bg)",
        bg2:     "var(--bg2)",
        bg3:     "var(--bg3)",
        border:  "var(--border)",
        accent:  "var(--accent)",
        accent2: "var(--accent2)",
        neon:    "var(--neon)",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "glow":       "glow 2s ease-in-out infinite",
      },
      keyframes: {
        glow: {
          "0%, 100%": { opacity: 1 },
          "50%":      { opacity: 0.5 },
        },
      },
    },
  },
  plugins: [],
};
