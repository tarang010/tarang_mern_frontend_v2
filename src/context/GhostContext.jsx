// Tarang — context/GhostContext.jsx
// Global state for the ghost mascot system.
// Tracks: enabled/disabled, current mood/message, active page phase,
// milestone count, appearance variant, and onboarding step.

import { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { useLocation } from "react-router-dom";

const GhostContext = createContext(null);

// ── Ghost moods ───────────────────────────────────────────────────────────────
export const GHOST_MOODS = {
  idle:        "idle",
  excited:     "excited",
  celebrating: "celebrating",
  thinking:    "thinking",
  proud:       "proud",
  waving:      "waving",
  sleeping:    "sleeping",   // used during audio / test phases
};

// ── Milestone definitions ────────────────────────────────────────────────────
export const MILESTONES = {
  1:  { label: "First Upload!",          cap: false, color: "#6366f1" },
  3:  { label: "Trilogy Complete",       cap: false, color: "#00d4ff" },
  5:  { label: "Halfway to Grad!",       cap: false, color: "#a78bfa" },
  10: { label: "Graduation Day!",        cap: true,  color: "#fbbf24" },
  20: { label: "Scholar Status",         cap: true,  color: "#34d399" },
  50: { label: "Grand Master Learner",   cap: true,  color: "#fb923c" },
};

// ── Contextual message pools ─────────────────────────────────────────────────
const MESSAGES = {
  dashboard_empty: [
    "Upload your first document — I'll be here to cheer you on! 👻",
    "No docs yet? Let's fix that. Hit that upload button!",
    "I'm bored without something to learn. Upload something!",
  ],
  dashboard_has_docs: [
    "Looking good! Keep that streak going 🔥",
    "Your learning sessions are all lined up. Let's go!",
    "Every document you finish makes me do a little dance 💃",
  ],
  upload_idle: [
    "Drop a PDF, DOCX, TXT or MD file here. I'll wait!",
    "Upload your study material and I'll turn it into something magical 🎵",
    "What are we learning today?",
  ],
  upload_success: [
    "Woohooo! Your audio session is being crafted right now! 🎉",
    "YAY! Give me a sec to work my magic on this one ✨",
    "Document received! I'm SO excited to build your audio session!",
  ],
  session_complete_1: [
    "Session 1 done! You're 1/3 of the way there. Keep it up! 💪",
    "Yeah!! First session complete! Come back for session 2!",
    "One down, two to go. You've got this! 🚀",
  ],
  session_complete_2: [
    "Session 2 in the bag! Final one will unlock soon ⚡",
    "Two for two! The hard one is next — I believe in you!",
    "Crushing it! Session 3 is gonna be the big one 🧠",
  ],
  session_complete_all: [
    "ALL sessions done!! You're officially a legend 🏆",
    "THREE for THREE! Go check your analytics — you earned it!",
    "Full completion! I'm doing my best ghost dance right now 👻💃",
  ],
  analytics_viewed: [
    "Look at those numbers! You're a learning machine 📊",
    "Analytics are live! Check out your weak spots — that's where growth hides.",
    "Every session teaches you something. The data doesn't lie!",
  ],
  leaderboard: [
    "Friendly competition makes you smarter! Go get the top spot 🥇",
    "See how your friends are doing — then beat them 😈",
  ],
  random_idle: [
    "Still here if you need me! 👋",
    "Did you know binaural beats need headphones to work? 🎧",
    "Spaced repetition is the secret weapon of top learners.",
    "The best time to study was yesterday. The next best time is now.",
    "Your brain is literally rewiring itself right now. Wild, right?",
  ],
};

const pickMessage = (pool) => {
  const arr = MESSAGES[pool] || MESSAGES.random_idle;
  return arr[Math.floor(Math.random() * arr.length)];
};

// ── Pages where ghost should NEVER appear ────────────────────────────────────
const SILENT_ROUTES = ["/listen/", "/test/"];

const isSilentRoute = (pathname) =>
  SILENT_ROUTES.some((r) => pathname.includes(r));

// ── Provider ─────────────────────────────────────────────────────────────────
export const GhostProvider = ({ children }) => {
  const location = useLocation();

  // Persisted settings
  const [enabled,    setEnabled]    = useState(() => {
    const v = localStorage.getItem("tarang_ghost_enabled");
    return v === null ? true : v === "true";
  });
  const [variant,    setVariant]    = useState(() =>
    localStorage.getItem("tarang_ghost_variant") || "default"
  );

  // Runtime state
  const [visible,    setVisible]    = useState(false);
  const [mood,       setMood]       = useState(GHOST_MOODS.idle);
  const [message,    setMessage]    = useState("");
  const [docCount,   setDocCount]   = useState(0);
  const [milestoneTriggered, setMilestoneTriggered] = useState(null);

  // Onboarding: has user ever uploaded their first doc?
  const [hasUploaded, setHasUploaded] = useState(() =>
    localStorage.getItem("tarang_ghost_uploaded") === "true"
  );

  const hideTimer  = useRef(null);
  const idleTimer  = useRef(null);

  // ── Persist settings ───────────────────────────────────────────────────────
  useEffect(() => {
    localStorage.setItem("tarang_ghost_enabled", enabled);
  }, [enabled]);

  useEffect(() => {
    localStorage.setItem("tarang_ghost_variant", variant);
  }, [variant]);

  // ── Auto-hide on silent routes ─────────────────────────────────────────────
  useEffect(() => {
    if (isSilentRoute(location.pathname)) {
      setVisible(false);
      clearTimeout(hideTimer.current);
      clearTimeout(idleTimer.current);
    }
  }, [location.pathname]);

  // ── Idle random appearances ────────────────────────────────────────────────
  useEffect(() => {
    if (!enabled || isSilentRoute(location.pathname)) return;

    // Random appearance every 90–180s when not already visible
    const scheduleIdle = () => {
      const delay = 90000 + Math.random() * 90000;
      idleTimer.current = setTimeout(() => {
        if (!visible) {
          showGhost(GHOST_MOODS.idle, pickMessage("random_idle"), 6000);
        }
        scheduleIdle();
      }, delay);
    };

    scheduleIdle();
    return () => clearTimeout(idleTimer.current);
  }, [enabled, location.pathname, visible]);

  // ── Core show/hide API ─────────────────────────────────────────────────────
  const showGhost = useCallback((newMood, newMessage, duration = 7000) => {
    if (!enabled) return;
    if (isSilentRoute(location.pathname)) return;

    clearTimeout(hideTimer.current);
    setMood(newMood);
    setMessage(newMessage);
    setVisible(true);

    if (duration > 0) {
      hideTimer.current = setTimeout(() => {
        setVisible(false);
        setMilestoneTriggered(null);
      }, duration);
    }
  }, [enabled, location.pathname]);

  const hideGhost = useCallback(() => {
    clearTimeout(hideTimer.current);
    setVisible(false);
    setMilestoneTriggered(null);
  }, []);

  // ── Trigger helpers (called from pages) ───────────────────────────────────
  const triggerUploadSuccess = useCallback(() => {
    setHasUploaded(true);
    localStorage.setItem("tarang_ghost_uploaded", "true");
    showGhost(GHOST_MOODS.celebrating, pickMessage("upload_success"), 8000);
  }, [showGhost]);

  const triggerSessionComplete = useCallback((sessionNum) => {
    const pool = sessionNum >= 3
      ? "session_complete_all"
      : sessionNum === 2
        ? "session_complete_2"
        : "session_complete_1";
    const m = sessionNum >= 3 ? GHOST_MOODS.celebrating : GHOST_MOODS.excited;
    showGhost(m, pickMessage(pool), 8000);
  }, [showGhost]);

  const triggerAnalytics = useCallback(() => {
    showGhost(GHOST_MOODS.proud, pickMessage("analytics_viewed"), 7000);
  }, [showGhost]);

  const triggerPageContext = useCallback((page, meta = {}) => {
    if (isSilentRoute(location.pathname)) return;
    if (!enabled) return;

    if (page === "dashboard") {
      const pool = meta.docCount === 0 ? "dashboard_empty" : "dashboard_has_docs";
      showGhost(GHOST_MOODS.waving, pickMessage(pool), 7000);
    } else if (page === "upload") {
      if (!hasUploaded) {
        showGhost(GHOST_MOODS.thinking, pickMessage("upload_idle"), 9000);
      }
    } else if (page === "leaderboard") {
      showGhost(GHOST_MOODS.excited, pickMessage("leaderboard"), 6000);
    }
  }, [enabled, hasUploaded, location.pathname, showGhost]);

  const triggerMilestone = useCallback((count) => {
    const milestone = MILESTONES[count];
    if (!milestone) return;
    setDocCount(count);
    setMilestoneTriggered(milestone);
    showGhost(GHOST_MOODS.celebrating, `${milestone.label} You've completed ${count} document${count > 1 ? "s" : ""}! 🎉`, 10000);
  }, [showGhost]);

  const checkMilestone = useCallback((count) => {
    if (MILESTONES[count]) triggerMilestone(count);
  }, [triggerMilestone]);

  return (
    <GhostContext.Provider value={{
      // State
      enabled, variant, visible, mood, message,
      docCount, milestoneTriggered, hasUploaded,
      // Controls
      setEnabled, setVariant,
      showGhost, hideGhost,
      // Triggers
      triggerUploadSuccess,
      triggerSessionComplete,
      triggerAnalytics,
      triggerPageContext,
      checkMilestone,
    }}>
      {children}
    </GhostContext.Provider>
  );
};

export const useGhost = () => {
  const ctx = useContext(GhostContext);
  if (!ctx) throw new Error("useGhost must be used inside GhostProvider");
  return ctx;
};
