// Tarang — components/ghost/GhostMascot.jsx
// The animated ghost SVG. Minimal & sleek aesthetic.
// Mood-driven expressions: idle, excited, celebrating, thinking, proud, waving.
// Milestone variants: graduation cap at doc #10+, color shifts.
// Appearance variants: default, neon, minimal.

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGhost, GHOST_MOODS, MILESTONES } from "../../context/GhostContext";

// ── Variant color palettes ────────────────────────────────────────────────────
const VARIANT_COLORS = {
  default: {
    body:   "#c4b5fd",   // soft lavender
    glow:   "rgba(139,92,246,0.35)",
    eyes:   "#1e1b4b",
    cheeks: "rgba(244,114,182,0.45)",
    tail:   "#a78bfa",
  },
  neon: {
    body:   "#00d4ff",
    glow:   "rgba(0,212,255,0.4)",
    eyes:   "#050914",
    cheeks: "rgba(0,212,255,0.3)",
    tail:   "#818cf8",
  },
  minimal: {
    body:   "#94a3b8",
    glow:   "rgba(148,163,184,0.2)",
    eyes:   "#0f172a",
    cheeks: "rgba(148,163,184,0.3)",
    tail:   "#64748b",
  },
};

// ── Eye shapes per mood ───────────────────────────────────────────────────────
const EyeShape = ({ mood, color }) => {
  switch (mood) {
    case GHOST_MOODS.celebrating:
    case GHOST_MOODS.excited:
      // Star / sparkle eyes
      return (
        <>
          <text x="28" y="52" fontSize="13" fill={color} textAnchor="middle">✦</text>
          <text x="52" y="52" fontSize="13" fill={color} textAnchor="middle">✦</text>
        </>
      );
    case GHOST_MOODS.thinking:
      // One eye narrowed
      return (
        <>
          <ellipse cx="28" cy="49" rx="5" ry="3" fill={color} />
          <ellipse cx="52" cy="49" rx="5" ry="6" fill={color} />
        </>
      );
    case GHOST_MOODS.proud:
      // Confident half-closed
      return (
        <>
          <ellipse cx="28" cy="49" rx="5" ry="4" fill={color} />
          <ellipse cx="52" cy="49" rx="5" ry="4" fill={color} />
          <rect x="23" y="44" width="10" height="3" rx="1.5" fill={color} opacity="0.7" />
          <rect x="47" y="44" width="10" height="3" rx="1.5" fill={color} opacity="0.7" />
        </>
      );
    case GHOST_MOODS.waving:
      // Friendly wide eyes
      return (
        <>
          <ellipse cx="28" cy="49" rx="6" ry="7" fill={color} />
          <ellipse cx="52" cy="49" rx="6" ry="7" fill={color} />
          <circle cx="30" cy="47" r="2" fill="white" opacity="0.7" />
          <circle cx="54" cy="47" r="2" fill="white" opacity="0.7" />
        </>
      );
    default:
      // Idle — calm oval eyes
      return (
        <>
          <ellipse cx="28" cy="49" rx="5" ry="6" fill={color} />
          <ellipse cx="52" cy="49" rx="5" ry="6" fill={color} />
          <circle cx="30" cy="47" r="2" fill="white" opacity="0.6" />
          <circle cx="54" cy="47" r="2" fill="white" opacity="0.6" />
        </>
      );
  }
};

// ── Mouth shapes per mood ─────────────────────────────────────────────────────
const MouthShape = ({ mood, eyeColor }) => {
  switch (mood) {
    case GHOST_MOODS.celebrating:
      return <path d="M28 63 Q40 74 52 63" stroke={eyeColor} strokeWidth="2.5" fill="none" strokeLinecap="round" />;
    case GHOST_MOODS.excited:
      return <ellipse cx="40" cy="65" rx="8" ry="5" fill={eyeColor} opacity="0.85" />;
    case GHOST_MOODS.thinking:
      return <path d="M30 65 Q40 62 50 65" stroke={eyeColor} strokeWidth="2" fill="none" strokeLinecap="round" />;
    case GHOST_MOODS.proud:
      return <path d="M30 63 Q40 70 50 63" stroke={eyeColor} strokeWidth="2.5" fill="none" strokeLinecap="round" />;
    case GHOST_MOODS.waving:
      return <path d="M28 63 Q40 73 52 63" stroke={eyeColor} strokeWidth="2.5" fill="none" strokeLinecap="round" />;
    default:
      return <path d="M32 64 Q40 69 48 64" stroke={eyeColor} strokeWidth="2" fill="none" strokeLinecap="round" />;
  }
};

// ── Graduation cap ────────────────────────────────────────────────────────────
const GraduationCap = ({ color }) => (
  <g>
    {/* Board */}
    <rect x="12" y="10" width="56" height="8" rx="2" fill="#1e293b" />
    {/* Top diamond */}
    <polygon points="40,2 56,10 40,12 24,10" fill="#fbbf24" />
    {/* Tassel */}
    <line x1="56" y1="10" x2="62" y2="22" stroke="#fbbf24" strokeWidth="2" />
    <circle cx="62" cy="24" r="3" fill="#fbbf24" />
  </g>
);

// ── Sparkle particles for celebrating mood ───────────────────────────────────
const Sparkles = ({ color }) => (
  <>
    {[
      { x: 8,  y: 20, delay: 0,    size: 10 },
      { x: 72, y: 18, delay: 0.15, size: 8  },
      { x: 5,  y: 50, delay: 0.3,  size: 6  },
      { x: 75, y: 55, delay: 0.1,  size: 9  },
    ].map((s, i) => (
      <motion.text
        key={i}
        x={s.x} y={s.y}
        fontSize={s.size}
        fill={color}
        textAnchor="middle"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: [0, 1, 0], scale: [0, 1.3, 0], y: [s.y, s.y - 12, s.y - 24] }}
        transition={{ duration: 1.2, delay: s.delay, repeat: Infinity, repeatDelay: 0.4 }}
      >
        ✦
      </motion.text>
    ))}
  </>
);

// ── Main Ghost SVG ────────────────────────────────────────────────────────────
const GhostSVG = ({ mood, variant, milestoneTriggered, size = 80 }) => {
  const colors   = VARIANT_COLORS[variant] || VARIANT_COLORS.default;
  const hasCap   = milestoneTriggered?.cap;
  const bodyColor = milestoneTriggered?.color ? milestoneTriggered.color : colors.body;

  // Body float animation: gentle up/down always
  const floatAnim = {
    y: [0, -6, 0],
    transition: { duration: 3, repeat: Infinity, ease: "easeInOut" },
  };

  // Extra wobble for excited/celebrating
  const wobblyAnim = {
    y:       [0, -8, -2, -8, 0],
    rotate:  [-3, 3, -3, 3, 0],
    transition: { duration: 0.8, repeat: Infinity, ease: "easeInOut" },
  };

  const bodyAnim = (mood === GHOST_MOODS.celebrating || mood === GHOST_MOODS.excited)
    ? wobblyAnim
    : floatAnim;

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 80 90"
      xmlns="http://www.w3.org/2000/svg"
      animate={bodyAnim}
      style={{ filter: `drop-shadow(0 4px 16px ${colors.glow})`, overflow: "visible" }}
    >
      {/* Glow halo */}
      <ellipse
        cx="40" cy="85" rx="22" ry="5"
        fill={colors.glow}
        opacity="0.5"
      />

      {/* ── Ghost body ── */}
      {/* Main shape: dome top + wavy bottom */}
      <path
        d="M10,45 Q10,15 40,15 Q70,15 70,45 L70,75 Q62,68 55,75 Q48,82 40,75 Q32,68 25,75 Q18,82 10,75 Z"
        fill={bodyColor}
        opacity="0.96"
      />

      {/* Subtle inner highlight */}
      <path
        d="M20,35 Q20,22 40,20 Q55,20 60,30"
        stroke="white"
        strokeWidth="1.5"
        fill="none"
        opacity="0.35"
        strokeLinecap="round"
      />

      {/* Graduation cap — conditionally rendered */}
      {hasCap && <GraduationCap color={colors.body} />}

      {/* ── Eyes ── */}
      <EyeShape mood={mood} color={colors.eyes} />

      {/* ── Cheeks (blush) ── */}
      <ellipse cx="20" cy="58" rx="6" ry="4" fill={colors.cheeks} />
      <ellipse cx="60" cy="58" rx="6" ry="4" fill={colors.cheeks} />

      {/* ── Mouth ── */}
      <MouthShape mood={mood} eyeColor={colors.eyes} />

      {/* ── Sparkles for celebrating ── */}
      {(mood === GHOST_MOODS.celebrating) && (
        <Sparkles color={colors.tail} />
      )}

      {/* ── Waving arm (waving mood) ── */}
      {mood === GHOST_MOODS.waving && (
        <motion.g
          animate={{ rotate: [-10, 20, -10] }}
          transition={{ duration: 0.5, repeat: Infinity }}
          style={{ transformOrigin: "68px 50px" }}
        >
          <ellipse cx="74" cy="46" rx="7" ry="5" fill={bodyColor} opacity="0.9" />
        </motion.g>
      )}
    </motion.svg>
  );
};

// ── Speech bubble ─────────────────────────────────────────────────────────────
const SpeechBubble = ({ message, onClose }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.85, y: 8 }}
    animate={{ opacity: 1, scale: 1,    y: 0 }}
    exit={{  opacity: 0, scale: 0.85, y: 8 }}
    transition={{ type: "spring", stiffness: 320, damping: 24 }}
    style={{
      position:     "absolute",
      bottom:       "calc(100% + 12px)",
      right:        0,
      width:        "220px",
      background:   "var(--bg2)",
      border:       "1px solid var(--border)",
      borderRadius: "14px 14px 4px 14px",
      padding:      "12px 14px",
      boxShadow:    "0 8px 32px rgba(0,0,0,0.35)",
      zIndex:       10,
    }}
  >
    {/* Tail */}
    <div style={{
      position:    "absolute",
      bottom:      "-8px",
      right:       "28px",
      width:       "0",
      height:      "0",
      borderLeft:  "8px solid transparent",
      borderRight: "8px solid transparent",
      borderTop:   "8px solid var(--border)",
    }} />
    <div style={{
      position:    "absolute",
      bottom:      "-6px",
      right:       "29px",
      width:       "0",
      height:      "0",
      borderLeft:  "7px solid transparent",
      borderRight: "7px solid transparent",
      borderTop:   "7px solid var(--bg2)",
    }} />

    <p style={{
      fontSize:   "12.5px",
      lineHeight: "1.55",
      color:      "var(--text)",
      margin:     0,
    }}>
      {message}
    </p>

    <button
      onClick={onClose}
      style={{
        position:   "absolute",
        top:        "6px",
        right:      "8px",
        background: "none",
        border:     "none",
        cursor:     "pointer",
        fontSize:   "10px",
        color:      "var(--muted)",
        lineHeight: 1,
        padding:    "2px 4px",
      }}
      title="Dismiss"
    >
      ✕
    </button>
  </motion.div>
);

// ── Milestone badge ───────────────────────────────────────────────────────────
const MilestoneBadge = ({ milestone }) => (
  <motion.div
    initial={{ opacity: 0, y: 8, scale: 0.8 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={{   opacity: 0, y: 4, scale: 0.9 }}
    style={{
      position:     "absolute",
      bottom:       "calc(100% + 8px)",
      right:        "50%",
      transform:    "translateX(50%)",
      whiteSpace:   "nowrap",
      background:   milestone.color,
      color:        "#fff",
      borderRadius: "999px",
      padding:      "4px 12px",
      fontSize:     "11px",
      fontWeight:   600,
      letterSpacing: "0.02em",
      boxShadow:    `0 0 16px ${milestone.color}88`,
    }}
  >
    🎓 {milestone.label}
  </motion.div>
);

// ── Root Ghost Widget (fixed position, bottom-right) ──────────────────────────
const GhostMascot = () => {
  const { enabled, variant, visible, mood, message, milestoneTriggered, hideGhost } = useGhost();

  if (!enabled) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="ghost-widget"
          initial={{ opacity: 0, y: 24, scale: 0.85 }}
          animate={{ opacity: 1, y: 0,  scale: 1    }}
          exit={{    opacity: 0, y: 16, scale: 0.9  }}
          transition={{ type: "spring", stiffness: 280, damping: 22 }}
          style={{
            position:  "fixed",
            bottom:    "28px",
            right:     "28px",
            zIndex:    9000,
            cursor:    "pointer",
            userSelect: "none",
          }}
          onClick={hideGhost}
          title="Click to dismiss"
        >
          {/* Milestone badge — floats above ghost */}
          <AnimatePresence>
            {milestoneTriggered && (
              <MilestoneBadge milestone={milestoneTriggered} />
            )}
          </AnimatePresence>

          {/* Speech bubble */}
          <AnimatePresence>
            {message && (
              <SpeechBubble
                key={message}
                message={message}
                onClose={hideGhost}
              />
            )}
          </AnimatePresence>

          {/* Ghost SVG */}
          <GhostSVG
            mood={mood}
            variant={variant}
            milestoneTriggered={milestoneTriggered}
            size={76}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default GhostMascot;
export { GhostSVG };
