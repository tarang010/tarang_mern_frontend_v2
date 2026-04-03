// Tarang 1.0.0.1 — context/ThemeContext.jsx
// Priority order for initial theme:
//   1. Class already on <html> (set by AuthContext on login from user preference)
//   2. localStorage (persisted from previous session)
//   3. System preference (prefers-color-scheme)

import { createContext, useContext, useState, useEffect, useCallback } from "react";

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState(() => {
    // Priority 1: class already applied by AuthContext (login sets it synchronously)
    if (document.documentElement.classList.contains("light")) return "light";
    if (document.documentElement.classList.contains("dark"))  return "dark";
    // Priority 2: persisted in localStorage from previous session
    const saved = localStorage.getItem("tarang_theme");
    if (saved === "dark" || saved === "light") return saved;
    // Priority 3: system preference
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  });

  // Whether the ripple animation is currently playing
  const [transitioning, setTransitioning] = useState(false);

  // Apply theme class to <html> and persist to localStorage on every change
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark",  theme === "dark");
    root.classList.toggle("light", theme === "light");
    localStorage.setItem("tarang_theme", theme);
  }, [theme]);

  // Toggle — switches theme immediately, fires ripple animation
  const toggleTheme = useCallback(() => {
    if (transitioning) return;
    setThemeState((prev) => (prev === "dark" ? "light" : "dark"));
    setTransitioning(true);
  }, [transitioning]);

  // Called by ThemeTransition when the ripple animation finishes
  const onTransitionComplete = useCallback(() => {
    setTransitioning(false);
  }, []);

  // Allow explicit set — used by AuthContext after login to sync preference
  const setTheme = useCallback((t) => {
    if (t !== "dark" && t !== "light") return;
    setThemeState(t);
  }, []);

  return (
    <ThemeContext.Provider value={{
      theme,
      isDark:               theme === "dark",
      toggleTheme,
      setTheme,
      transitioning,
      onTransitionComplete,
    }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
};
