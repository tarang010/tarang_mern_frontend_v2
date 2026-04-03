// Tarang 2.0.0 — context/AuthContext.jsx

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { getMe } from "../api/auth";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount — restore session from localStorage
  useEffect(() => {
    const restore = async () => {
      const token = localStorage.getItem("tarang_token");
      if (!token) { setLoading(false); return; }
      try {
        const res = await getMe();
        setUser(res.data.user);
      } catch {
        localStorage.removeItem("tarang_token");
        localStorage.removeItem("tarang_user");
      } finally {
        setLoading(false);
      }
    };
    restore();
  }, []);

  const login = useCallback((token, userData) => {
    localStorage.setItem("tarang_token", token);
    localStorage.setItem("tarang_user",  JSON.stringify(userData));
    setUser(userData);
    // Apply saved theme preference if present
    if (userData?.themePreference) {
      localStorage.setItem("tarang_theme", userData.themePreference);
      const root = document.documentElement;
      root.classList.toggle("dark",  userData.themePreference === "dark");
      root.classList.toggle("light", userData.themePreference === "light");
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("tarang_token");
    localStorage.removeItem("tarang_user");
    setUser(null);
  }, []);

  // ── updateUser — patch user state in context + localStorage ──────────────
  // Called after quiz result, cognitive mode override, or preference change
  // without needing a full re-login.
  const updateUser = useCallback((patch) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...patch };
      localStorage.setItem("tarang_user", JSON.stringify(updated));
      return updated;
    });
  }, []);

  const isAdmin = user?.role === "admin";

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateUser, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};