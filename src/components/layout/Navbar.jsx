// Tarang 1.0.0.1 — components/layout/Navbar.jsx  [GHOST UPDATE]
// Changes vs original:
//   • Replaced static username + logout button with <ProfilePanel />
//   • ProfilePanel handles profile dropdown, ghost settings, logout, chat-with-us

import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../context/AuthContext";
import ThemeToggle from "../common/ThemeToggle";
import NotificationBell from "../common/NotificationBell";
import ProfilePanel from "../common/ProfilePanel";   // ← NEW

const navLinks = [
  { to: "/dashboard",   label: "Dashboard" },
  { to: "/upload",      label: "Upload" },
  { to: "/leaderboard", label: "Leaderboard" },
  { to: "/about",       label: "About" },
];

const adminLinks = [
  { to: "/admin", label: "Admin" },
];

// ── Hamburger icon ────────────────────────────────────────────────────────────
const HamburgerIcon = ({ open }) => (
  <div style={{ width: "20px", height: "20px", position: "relative", cursor: "pointer" }}>
    {[0, 1, 2].map((i) => (
      <motion.span
        key={i}
        animate={
          open
            ? i === 0 ? { rotate: 45,  y: 7,  opacity: 1 }
            : i === 1 ? { opacity: 0 }
            :           { rotate: -45, y: -7, opacity: 1 }
            : { rotate: 0, y: i === 0 ? 0 : i === 1 ? 7 : 14, opacity: 1 }
        }
        transition={{ duration: 0.22, ease: "easeInOut" }}
        style={{
          position:        "absolute",
          left:            0,
          top:             0,
          width:           "20px",
          height:          "2px",
          borderRadius:    "2px",
          background:      "var(--text)",
          transformOrigin: "center",
        }}
      />
    ))}
  </div>
);

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  const handleLogout = () => {
    logout();
    navigate("/auth");
    setOpen(false);
  };

  useEffect(() => { setOpen(false); }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const links = isAdmin ? [...navLinks, ...adminLinks] : navLinks;

  return (
    <>
      <nav
        ref={menuRef}
        className="fixed top-0 left-0 right-0 z-40 backdrop-blur-md border-b border-border"
        style={{ background: "color-mix(in srgb, var(--bg) 88%, transparent)" }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">

          {/* Brand */}
          <Link
            to="/dashboard"
            className="flex items-center gap-2.5 flex-shrink-0"
            style={{ textDecoration: "none" }}
          >
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.4)" }}
            >
              <div className="w-3 h-3 rounded-full" style={{ background: "#6366f1" }} />
            </div>
            <span className="font-semibold text-sm tracking-wide" style={{ color: "var(--text)" }}>
              Tarang
            </span>
            <span className="text-xs font-mono hidden sm:inline" style={{ color: "var(--muted)" }}>
              2.0.0
            </span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-1">
            {links.map(({ to, label }) => {
              const active = location.pathname.startsWith(to);
              return (
                <Link
                  key={to}
                  to={to}
                  className="relative px-3 py-1.5 text-sm rounded-lg transition-colors"
                  style={{ color: active ? "var(--text)" : "var(--muted)", textDecoration: "none" }}
                >
                  {active && (
                    <motion.div
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-lg"
                      style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)" }}
                      transition={{ type: "spring", duration: 0.4 }}
                    />
                  )}
                  <span className="relative z-10">{label}</span>
                </Link>
              );
            })}
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            <NotificationBell />
            <ThemeToggle />

            {/* ── ProfilePanel replaces username + logout ── */}
            {user && <ProfilePanel />}

            {/* Hamburger — mobile only */}
            <button
              className="md:hidden flex items-center justify-center w-8 h-8 rounded-lg"
              style={{ background: "transparent", border: "none", padding: 0 }}
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              <HamburgerIcon open={open} />
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22, ease: "easeInOut" }}
              style={{ overflow: "hidden", borderTop: "1px solid var(--border)", background: "var(--bg2)" }}
            >
              <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col gap-1">
                {/* User info on mobile */}
                {user && (
                  <div
                    className="flex items-center gap-3 px-3 py-2 rounded-lg mb-1"
                    style={{ background: "var(--bg3)", border: "1px solid var(--border)" }}
                  >
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                      style={{ background: "rgba(99,102,241,0.2)", color: "#6366f1" }}
                    >
                      {user.name?.[0]?.toUpperCase() || "U"}
                    </div>
                    <div>
                      <p className="text-sm font-medium" style={{ color: "var(--text)" }}>{user.name}</p>
                      <p className="text-xs" style={{ color: "var(--muted)" }}>{user.role}</p>
                    </div>
                  </div>
                )}

                {links.map(({ to, label }) => {
                  const active = location.pathname.startsWith(to);
                  return (
                    <Link
                      key={to}
                      to={to}
                      style={{
                        display: "flex", alignItems: "center",
                        padding: "10px 12px", borderRadius: "8px",
                        fontSize: "14px", fontWeight: active ? 500 : 400,
                        color: active ? "var(--text)" : "var(--muted)",
                        background: active ? "rgba(99,102,241,0.08)" : "transparent",
                        border: active ? "1px solid rgba(99,102,241,0.2)" : "1px solid transparent",
                        textDecoration: "none", transition: "all 0.15s",
                      }}
                    >
                      {label}
                      {active && <span className="ml-auto text-xs" style={{ color: "#6366f1" }}>●</span>}
                    </Link>
                  );
                })}

                <button
                  onClick={handleLogout}
                  style={{
                    marginTop: "4px", padding: "10px 12px", borderRadius: "8px",
                    fontSize: "14px", color: "var(--muted)", background: "transparent",
                    border: "1px solid var(--border)", cursor: "pointer", textAlign: "left",
                    transition: "all 0.15s",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = "#ef4444"; e.currentTarget.style.borderColor = "rgba(239,68,68,0.4)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = "var(--muted)"; e.currentTarget.style.borderColor = "var(--border)"; }}
                >
                  Sign out
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </>
  );
};

export default Navbar;
