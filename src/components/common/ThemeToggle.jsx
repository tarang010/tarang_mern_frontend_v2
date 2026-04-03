// Tarang 1.0.0.1 — components/common/ThemeToggle.jsx

import { useTheme } from "../../context/ThemeContext";
import { motion } from "framer-motion";

const ThemeToggle = () => {
  const { isDark, toggleTheme, transitioning } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      disabled={transitioning}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="relative w-14 h-7 rounded-full border flex-shrink-0
                 focus:outline-none disabled:opacity-50 transition-colors duration-300"
      style={{
        background:  isDark ? "#0d1526" : "#e2e8f0",
        borderColor: isDark ? "#1e293b" : "#cbd5e1",
      }}
    >
      {/* Sun icon — left side */}
      <span
        className="absolute left-1.5 top-1/2 -translate-y-1/2 text-xs transition-opacity duration-300"
        style={{ opacity: isDark ? 0.3 : 0.9 }}
      >
        ☀
      </span>

      {/* Moon icon — right side */}
      <span
        className="absolute right-1.5 top-1/2 -translate-y-1/2 text-xs transition-opacity duration-300"
        style={{ opacity: isDark ? 0.9 : 0.3 }}
      >
        ☽
      </span>

      {/* Sliding knob */}
      <motion.div
        animate={{ x: isDark ? 28 : 2 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className="absolute top-1 w-5 h-5 rounded-full"
        style={{
          background: isDark ? "#6366f1" : "#f59e0b",
          boxShadow:  isDark
            ? "0 0 8px rgba(99,102,241,0.7)"
            : "0 0 8px rgba(245,158,11,0.7)",
        }}
      />
    </button>
  );
};

export default ThemeToggle;
