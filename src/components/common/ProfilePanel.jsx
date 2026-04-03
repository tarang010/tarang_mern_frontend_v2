// Tarang 2.0.0 — components/common/ProfilePanel.jsx
// Profile dropdown in Navbar.
// Fix: QuizModal is now portalled to document.body via ReactDOM.createPortal
//      so it can never be clipped by Navbar overflow / stacking contexts.

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../context/AuthContext";
import { useGhost, GHOST_MOODS } from "../../context/GhostContext";
import QuizModal from "./QuizModal";

const MODE_META = {
  deep_focus:      { label: "Deep Focus",      color: "#00d4ff" },
  memory:          { label: "Memory",          color: "#a78bfa" },
  calm:            { label: "Calm",            color: "#34d399" },
  deep_relaxation: { label: "Deep Relaxation", color: "#fb923c" },
  sleep:           { label: "Sleep",           color: "#818cf8" },
};

const GHOST_VARIANTS = [
  { key: "default", label: "Lavender" },
  { key: "neon",    label: "Neon"     },
  { key: "minimal", label: "Slate"    },
];

const ProfilePanel = () => {
  const { user, logout }                                         = useAuth();
  const { enabled, setEnabled, variant, setVariant, showGhost } = useGhost();
  const navigate                                                 = useNavigate();

  const [open,     setOpen]     = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const panelRef                = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const handleLogout = () => {
    logout();
    navigate("/auth");
    setOpen(false);
  };

  const handleGhostToggle = () => {
    const next = !enabled;
    setEnabled(next);
    if (next) {
      setTimeout(() => showGhost(GHOST_MOODS.waving, "I'm back! 👻", 5000), 300);
    }
  };

  const modeMeta = user?.preferredCognitiveMode
    ? MODE_META[user.preferredCognitiveMode]
    : null;

  return (
    <>
      <div ref={panelRef} style={{ position: "relative" }}>

        {/* ── Trigger button ── */}
        <button
          onClick={() => setOpen((v) => !v)}
          style={{
            display:      "flex",
            alignItems:   "center",
            gap:          "8px",
            padding:      "5px 10px 5px 6px",
            borderRadius: "10px",
            border:       `1px solid ${open ? "rgba(99,102,241,0.5)" : "var(--border)"}`,
            background:   open ? "rgba(99,102,241,0.08)" : "var(--bg3)",
            cursor:       "pointer",
            transition:   "all 0.15s",
          }}
        >
          {/* Avatar */}
          <div style={{
            width: "26px", height: "26px", borderRadius: "8px",
            background: "rgba(99,102,241,0.2)",
            border: "1px solid rgba(99,102,241,0.4)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "11px", fontWeight: 700, color: "#6366f1", flexShrink: 0,
          }}>
            {user?.name?.[0]?.toUpperCase() || "U"}
          </div>
          <div style={{ textAlign: "left" }}>
            <p style={{ fontSize: "12px", fontWeight: 500, color: "var(--text)", lineHeight: 1.2 }}>
              {user?.name?.split(" ")[0] || "User"}
            </p>
            <p style={{ fontSize: "10px", color: "var(--muted)", lineHeight: 1.2 }}>
              {user?.role}
            </p>
          </div>
          {/* Chevron */}
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
               stroke="var(--muted)" strokeWidth="2" strokeLinecap="round">
            <polyline points={open ? "18 15 12 9 6 15" : "6 9 12 15 18 9"} />
          </svg>
        </button>

        {/* ── Dropdown panel ── */}
        <AnimatePresence>
          {open && (
            <motion.div
              key="profile-panel"
              initial={{ opacity: 0, y: 8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1    }}
              exit={{   opacity: 0, y: 6, scale: 0.97  }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              style={{
                position:     "absolute",
                top:          "calc(100% + 8px)",
                right:        0,
                width:        "300px",
                background:   "var(--bg2)",
                border:       "1px solid var(--border)",
                borderRadius: "14px",
                boxShadow:    "0 16px 48px rgba(0,0,0,0.4)",
                overflow:     "hidden",
                zIndex:       200,
              }}
            >
              {/* ── User info ── */}
              <div style={{
                padding:      "16px",
                borderBottom: "1px solid var(--border)",
                display:      "flex",
                alignItems:   "center",
                gap:          "12px",
              }}>
                <div style={{
                  width: "40px", height: "40px", borderRadius: "12px",
                  background: "rgba(99,102,241,0.15)",
                  border: "1px solid rgba(99,102,241,0.4)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "16px", fontWeight: 700, color: "#6366f1", flexShrink: 0,
                }}>
                  {user?.name?.[0]?.toUpperCase() || "U"}
                </div>
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontSize: "14px", fontWeight: 500, color: "var(--text)", marginBottom: "2px" }}>
                    {user?.name}
                  </p>
                  <p style={{ fontSize: "11px", color: "var(--muted)", marginBottom: "4px" }}>
                    {user?.email}
                  </p>
                  <span style={{
                    display: "inline-block",
                    fontSize: "10px", fontWeight: 600,
                    padding: "2px 8px", borderRadius: "999px",
                    background: "rgba(99,102,241,0.12)",
                    border: "1px solid rgba(99,102,241,0.3)",
                    color: "#a5b4fc",
                    textTransform: "capitalize",
                  }}>
                    {user?.role}
                  </span>
                </div>
              </div>

              {/* ── Cognitive mode row ── */}
              <div style={{
                padding:      "12px 16px",
                borderBottom: "1px solid var(--border)",
              }}>
                <p style={{
                  fontSize: "10px", fontWeight: 500,
                  textTransform: "uppercase", letterSpacing: "0.12em",
                  color: "var(--muted)", marginBottom: "8px",
                }}>
                  Cognitive mode
                </p>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
                  {modeMeta ? (
                    <div style={{ display: "flex", alignItems: "center", gap: "7px" }}>
                      <div style={{
                        width: "8px", height: "8px", borderRadius: "50%",
                        background: modeMeta.color,
                        boxShadow: `0 0 6px ${modeMeta.color}88`,
                        flexShrink: 0,
                      }} />
                      <span style={{ fontSize: "13px", fontWeight: 500, color: "var(--text)" }}>
                        {modeMeta.label}
                      </span>
                    </div>
                  ) : (
                    <span style={{ fontSize: "12px", color: "var(--muted)" }}>
                      Not set yet
                    </span>
                  )}

                  {/* Take / Retake quiz — closes dropdown first, then opens modal */}
                  <button
                    onClick={() => { setOpen(false); setShowQuiz(true); }}
                    style={{
                      fontSize:     "11px",
                      fontWeight:   500,
                      padding:      "4px 10px",
                      borderRadius: "6px",
                      border:       "1px solid var(--border)",
                      background:   "var(--bg3)",
                      color:        "var(--muted)",
                      cursor:       "pointer",
                      transition:   "all 0.15s",
                      whiteSpace:   "nowrap",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = "var(--accent)";
                      e.currentTarget.style.color       = "var(--accent)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "var(--border)";
                      e.currentTarget.style.color       = "var(--muted)";
                    }}
                  >
                    {modeMeta ? "Retake quiz" : "Take quiz"}
                  </button>
                </div>
              </div>

              {/* ── Ghost mascot section ── */}
              <div style={{
                padding:      "12px 16px",
                borderBottom: "1px solid var(--border)",
              }}>
                <p style={{
                  fontSize: "10px", fontWeight: 500,
                  textTransform: "uppercase", letterSpacing: "0.12em",
                  color: "var(--muted)", marginBottom: "10px",
                }}>
                  Ghost Mascot
                </p>

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <div style={{
                      width: "32px", height: "32px", borderRadius: "10px",
                      background: "rgba(139,92,246,0.12)",
                      border: "1px solid rgba(139,92,246,0.3)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "16px",
                    }}>
                      👻
                    </div>
                    <div>
                      <p style={{ fontSize: "12px", fontWeight: 500, color: "var(--text)", marginBottom: "1px" }}>
                        {enabled ? "Ghost is active" : "Ghost is hidden"}
                      </p>
                      <p style={{ fontSize: "11px", color: "var(--muted)" }}>
                        {enabled ? "Guides & celebrates with you" : "Enable to show mascot"}
                      </p>
                    </div>
                  </div>

                  <div
                    onClick={handleGhostToggle}
                    style={{
                      width: "36px", height: "20px",
                      borderRadius: "10px",
                      background: enabled ? "var(--accent)" : "var(--border)",
                      position: "relative", cursor: "pointer",
                      transition: "background 0.2s", flexShrink: 0,
                    }}
                  >
                    <div style={{
                      position: "absolute",
                      top: "2px",
                      left: enabled ? "18px" : "2px",
                      width: "16px", height: "16px",
                      borderRadius: "50%",
                      background: "#fff",
                      transition: "left 0.2s",
                      boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
                    }} />
                  </div>
                </div>

                {enabled && (
                  <div>
                    <p style={{ fontSize: "10px", color: "var(--muted)", marginBottom: "6px" }}>Appearance</p>
                    <div style={{ display: "flex", gap: "6px" }}>
                      {GHOST_VARIANTS.map((v) => (
                        <button
                          key={v.key}
                          onClick={() => setVariant(v.key)}
                          style={{
                            flex:           1,
                            padding:        "5px 6px",
                            borderRadius:   "7px",
                            border:         `1px solid ${variant === v.key ? "var(--accent)" : "var(--border)"}`,
                            background:     variant === v.key ? "rgba(99,102,241,0.1)" : "var(--bg3)",
                            fontSize:       "11px", fontWeight: 500,
                            color:          variant === v.key ? "var(--accent)" : "var(--muted)",
                            cursor:         "pointer",
                            display:        "flex", alignItems: "center",
                            justifyContent: "center", gap: "5px",
                            transition:     "all 0.15s",
                          }}
                        >
                          <div style={{
                            width: "6px", height: "6px", borderRadius: "50%",
                            background: v.key === "default" ? "#c4b5fd"
                                      : v.key === "neon"    ? "#00d4ff"
                                      : "#94a3b8",
                          }} />
                          {v.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* ── Chat with us ── */}
              <div style={{ padding: "4px 8px" }}>
                <button
                  onClick={() => {
                    setOpen(false);
                    window.open("mailto:tarang.termoid@gmail.com", "_blank");
                  }}
                  style={{
                    width: "100%", display: "flex", alignItems: "center",
                    gap: "10px", padding: "9px 10px", borderRadius: "8px",
                    border: "none", background: "transparent", cursor: "pointer",
                    transition: "background 0.15s", textAlign: "left",
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = "var(--bg3)"}
                  onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                >
                  <div style={{
                    width: "28px", height: "28px", borderRadius: "8px",
                    background: "rgba(99,102,241,0.1)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "14px", flexShrink: 0,
                  }}>
                    💬
                  </div>
                  <div>
                    <p style={{ fontSize: "12px", fontWeight: 500, color: "var(--text)", marginBottom: "1px" }}>
                      Chat with us
                    </p>
                    <p style={{ fontSize: "11px", color: "var(--muted)" }}>Feedback, bugs, ideas</p>
                  </div>
                </button>

                {/* Sign out */}
                <button
                  onClick={handleLogout}
                  style={{
                    width: "100%", display: "flex", alignItems: "center",
                    gap: "10px", padding: "9px 10px", borderRadius: "8px",
                    border: "none", background: "transparent", cursor: "pointer",
                    transition: "background 0.15s", textAlign: "left",
                    marginBottom: "4px",
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = "var(--error-bg)"}
                  onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                >
                  <div style={{
                    width: "28px", height: "28px", borderRadius: "8px",
                    background: "rgba(239,68,68,0.1)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "14px", flexShrink: 0,
                  }}>
                    🚪
                  </div>
                  <p style={{ fontSize: "12px", fontWeight: 500, color: "var(--error-text)" }}>
                    Sign out
                  </p>
                </button>
              </div>

            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/*
        ── QuizModal portal ──────────────────────────────────────────────────
        Rendered directly on document.body so it escapes any Navbar overflow,
        z-index, or transform stacking context that would misplace the sheet.
      */}
      {showQuiz && createPortal(
        <AnimatePresence>
          <QuizModal onClose={() => setShowQuiz(false)} />
        </AnimatePresence>,
        document.body
      )}
    </>
  );
};

export default ProfilePanel;
