// Tarang — components/ghost/LandingGhost.jsx  [v4 — ribbon lemniscate]
// Landing page ghost sequence:
//   Phase 1 "intro"   — Ghost rises from bottom, speech bubble introduces Phantom
//   Phase 2 "ribbon"  — Ghost traces a lemniscate (∞) path 2.5 loops
//                       Trail is a smooth continuous neon ribbon (NOT dots)
//                       Ribbon drawn with ctx.lineTo + shadowBlur glow, tapering lineWidth
//   Phase 3 "flying"  — Ghost glides to [data-landing-cta] button
//   Phase 4 "seated"  — Ghost pulses on the button, tooltip says "Click me to get started"
//
// Plays once per browser session via sessionStorage.
// Trail colour cycles through Tarang brand colours smoothly via HSL interpolation.

import { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ── Brand colour stops for the ribbon trail ───────────────────────────────────
// Interpolated smoothly along the path — no hard jumps
const RIBBON_COLORS = [
  { r: 99,  g: 102, b: 241 },   // indigo  #6366f1
  { r: 0,   g: 212, b: 255 },   // cyan    #00d4ff
  { r: 167, g: 139, b: 250 },   // violet  #a78bfa
  { r: 52,  g: 211, b: 153 },   // emerald #34d399
  { r: 251, g: 146, b: 60  },   // orange  #fb923c
  { r: 244, g: 114, b: 182 },   // pink    #f472b6
  { r: 129, g: 140, b: 248 },   // periwinkle #818cf8
  { r: 99,  g: 102, b: 241 },   // back to indigo (seamless loop)
];

// Interpolate between colour stops — returns `rgb(r,g,b)` string
const lerpColor = (t) => {
  const scaled  = t * (RIBBON_COLORS.length - 1);
  const idx     = Math.floor(scaled);
  const frac    = scaled - idx;
  const a       = RIBBON_COLORS[Math.min(idx,     RIBBON_COLORS.length - 1)];
  const b       = RIBBON_COLORS[Math.min(idx + 1, RIBBON_COLORS.length - 1)];
  return {
    r: Math.round(a.r + (b.r - a.r) * frac),
    g: Math.round(a.g + (b.g - a.g) * frac),
    b: Math.round(a.b + (b.b - a.b) * frac),
  };
};

// ── Lemniscate path builder ───────────────────────────────────────────────────
// Bernoulli lemniscate: x = a·cos(t)/(1+sin²t), y = a·sin(t)·cos(t)/(1+sin²t)
// `loops` = how many times to trace the figure-8 (2.5 = 2 full loops + half)
// Returns array of {x, y} in screen coordinates
const buildLemniscatePath = ({ cx, cy, a, loops, steps }) => {
  const points = [];
  const total  = loops * Math.PI * 2;
  for (let i = 0; i <= steps; i++) {
    const t    = (i / steps) * total;
    const denom = 1 + Math.sin(t) * Math.sin(t);
    const x    = cx + a * Math.cos(t) / denom;
    const y    = cy + a * Math.sin(t) * Math.cos(t) / denom;
    points.push({ x, y });
  }
  return points;
};

// ── Ribbon renderer ───────────────────────────────────────────────────────────
// Draws the growing ribbon trail as a series of line segments.
// Each segment uses the colour at that point in the path.
// Older segments fade via stored opacity values.
// lineWidth tapers from 3px (newest) down toward 0.5px (oldest).
const drawRibbon = (ctx, trail) => {
  if (trail.length < 2) return;

  for (let i = 1; i < trail.length; i++) {
    const prev    = trail[i - 1];
    const curr    = trail[i];
    const age     = curr.opacity;           // 1.0 = newest, 0 = invisible
    const { r, g, b } = curr.color;

    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(curr.x, curr.y);

    // Line width tapers: newest = 3.5px, oldest = 0.4px
    ctx.lineWidth    = 0.4 + age * 3.1;
    ctx.strokeStyle  = `rgba(${r},${g},${b},${age})`;
    ctx.shadowColor  = `rgba(${r},${g},${b},${age * 0.9})`;
    ctx.shadowBlur   = 18 * age;
    ctx.lineCap      = "round";
    ctx.stroke();
  }
  // Reset shadow so it doesn't bleed
  ctx.shadowBlur = 0;
};

// ── Ghost SVG ─────────────────────────────────────────────────────────────────
const MiniGhost = ({ color = "#c4b5fd", size = 52 }) => (
  <svg
    width={size} height={Math.round(size * 1.12)}
    viewBox="0 0 80 90"
    style={{
      filter:   `drop-shadow(0 0 16px ${color})`,
      overflow: "visible",
      display:  "block",
    }}
  >
    <ellipse cx="40" cy="84" rx="18" ry="4" fill={`${color}44`} />
    <path
      d="M13,44 Q13,16 40,16 Q67,16 67,44 L67,72 Q60,66 53,72 Q46,78 40,72 Q34,66 27,72 Q20,78 13,72 Z"
      fill={color} opacity="0.95"
    />
    <path
      d="M23,35 Q23,23 40,21 Q54,21 59,29"
      stroke="white" strokeWidth="1.5" fill="none" opacity=".32" strokeLinecap="round"
    />
    {/* Sparkle eyes — excited on landing */}
    <text x="28" y="53" fontSize="12" fill="#1e1b4b" textAnchor="middle">✦</text>
    <text x="52" y="53" fontSize="12" fill="#1e1b4b" textAnchor="middle">✦</text>
    <path d="M28 62 Q40 73 52 62" stroke="#1e1b4b" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    <ellipse cx="20" cy="57" rx="5" ry="3.5" fill="rgba(244,114,182,0.5)" />
    <ellipse cx="60" cy="57" rx="5" ry="3.5" fill="rgba(244,114,182,0.5)" />
  </svg>
);

// ── Intro speech bubble ───────────────────────────────────────────────────────
const IntroBubble = ({ visible }) => (
  <AnimatePresence>
    {visible && (
      <motion.div
        initial={{ opacity: 0, scale: 0.82, y: 10 }}
        animate={{ opacity: 1,  scale: 1,   y: 0  }}
        exit={{   opacity: 0,  scale: 0.82, y: 10 }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
        style={{
          position:       "absolute",
          bottom:         "calc(100% + 14px)",
          left:           "50%",
          transform:      "translateX(-50%)",
          background:     "rgba(5,9,20,0.92)",
          border:         "1px solid rgba(99,102,241,0.55)",
          borderRadius:   "16px",
          padding:        "12px 16px",
          width:          "240px",
          textAlign:      "center",
          boxShadow:      "0 8px 32px rgba(0,0,0,.55), 0 0 24px rgba(99,102,241,.2)",
          backdropFilter: "blur(8px)",
          pointerEvents:  "none",
          zIndex:         2,
        }}
      >
        {/* Bubble tail */}
        <div style={{
          position: "absolute", bottom: "-8px", left: "50%", transform: "translateX(-50%)",
          width: 0, height: 0,
          borderLeft: "8px solid transparent", borderRight: "8px solid transparent",
          borderTop:  "8px solid rgba(99,102,241,0.55)",
        }} />
        <div style={{
          position: "absolute", bottom: "-6px", left: "50%", transform: "translateX(-50%)",
          width: 0, height: 0,
          borderLeft: "7px solid transparent", borderRight: "7px solid transparent",
          borderTop:  "7px solid rgba(5,9,20,0.92)",
        }} />
        <p style={{ fontSize: "13px", lineHeight: 1.55, color: "#e2e8f0", margin: 0 }}>
          Hey! I'm{" "}
          <span style={{ color: "#a78bfa", fontWeight: 600 }}>Phantom</span>
          {" "}— your Tarang guide.{" "}
          <span style={{ color: "#00d4ff" }}>Let me show you around! ✨</span>
        </p>
      </motion.div>
    )}
  </AnimatePresence>
);

// ── Seated hint tooltip ───────────────────────────────────────────────────────
const SeatedHint = () => (
  <motion.div
    initial={{ opacity: 0, y: 6 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.5 }}
    style={{
      position:       "absolute",
      bottom:         "calc(100% + 10px)",
      left:           "50%",
      transform:      "translateX(-50%)",
      whiteSpace:     "nowrap",
      background:     "rgba(5,9,20,0.9)",
      border:         "1px solid rgba(99,102,241,0.5)",
      borderRadius:   "8px",
      padding:        "6px 14px",
      fontSize:       "12px",
      color:          "#a5b4fc",
      backdropFilter: "blur(6px)",
      pointerEvents:  "none",
      zIndex:         2,
    }}
  >
    Click me to get started →
  </motion.div>
);

// ── Main component ────────────────────────────────────────────────────────────
const LandingGhost = () => {
  const canvasRef  = useRef(null);
  const rafRef     = useRef(null);
  const trailRef   = useRef([]);            // ribbon trail points
  const pathRef    = useRef([]);            // full lemniscate path
  const pathIdx    = useRef(0);             // current position along path

  const [phase,      setPhase]      = useState("hidden");
  const [ghostX,     setGhostX]     = useState(0);
  const [ghostY,     setGhostY]     = useState(0);
  const [ghostColor, setGhostColor] = useState("#6366f1");

  // ── Canvas resize ──────────────────────────────────────────────────────────
  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }, []);

  // ── Fade and clear trail ──────────────────────────────────────────────────
  // Called once per animation frame. Reduces opacity of every trail point.
  const TRAIL_FADE    = 0.008;   // how fast old segments fade (lower = longer trail)
  const TRAIL_MAX_LEN = 320;     // max points kept in trail array

  // ── Fly ghost to CTA button ────────────────────────────────────────────────
  const flyToButton = useCallback(() => {
    setPhase("flying");
    setGhostColor("#6366f1");

    // Find the CTA button by data attribute
    const btn = document.querySelector("[data-landing-cta]");
    if (btn) {
      const rect = btn.getBoundingClientRect();
      // Position ghost centred above the button
      setGhostX(rect.left + rect.width / 2 - 26);
      setGhostY(rect.top  - 76);
    } else {
      // Fallback: bottom centre of screen
      setGhostX(window.innerWidth  / 2 - 26);
      setGhostY(window.innerHeight - 180);
    }

    // After flight animation completes, enter seated phase
    setTimeout(() => {
      setPhase("seated");
      // Fade out trail over 2s
      const fadeInterval = setInterval(() => {
        const canvas = canvasRef.current;
        if (!canvas) { clearInterval(fadeInterval); return; }
        const ctx = canvas.getContext("2d");
        // Draw a semi-transparent overlay to fade the trail
        ctx.fillStyle = "rgba(5,9,20,0.06)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        // Reduce trail opacity
        trailRef.current = trailRef.current.map((p) => ({ ...p, opacity: p.opacity - 0.03 }))
          .filter((p) => p.opacity > 0);
        if (trailRef.current.length === 0) {
          clearInterval(fadeInterval);
          ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
      }, 50);
    }, 1100);
  }, []);

  // ── Ribbon animation loop ──────────────────────────────────────────────────
  const runRibbon = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx    = canvas.getContext("2d");
    const path   = pathRef.current;

    // Steps per frame — controls speed of ghost along the ribbon
    const STEPS_PER_FRAME = 4;

    const tick = () => {
      // Advance ghost along path
      let done = false;
      for (let s = 0; s < STEPS_PER_FRAME; s++) {
        if (pathIdx.current >= path.length - 1) { done = true; break; }
        pathIdx.current += 1;

        const pt  = path[pathIdx.current];
        const t   = pathIdx.current / path.length;  // 0→1 along full path
        const col = lerpColor(t);

        // Add point to ribbon trail
        trailRef.current.push({ x: pt.x, y: pt.y, color: col, opacity: 1.0 });

        // Trim trail to max length
        if (trailRef.current.length > TRAIL_MAX_LEN) {
          trailRef.current.shift();
        }

        // Update ghost visual position
        setGhostX(pt.x - 26);
        setGhostY(pt.y - 58);
        setGhostColor(`rgb(${col.r},${col.g},${col.b})`);
      }

      // Fade older trail segments
      trailRef.current = trailRef.current.map((p, i) => {
        // Newest points stay at 1.0, older points fade gradually
        const targetOpacity = i / trailRef.current.length;
        return { ...p, opacity: Math.max(0, Math.min(1, targetOpacity + 0.15)) };
      });

      // Redraw canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      drawRibbon(ctx, trailRef.current);

      if (done) {
        cancelAnimationFrame(rafRef.current);
        // Small pause before flying to button
        setTimeout(flyToButton, 300);
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [flyToButton]);

  // ── Start full sequence ────────────────────────────────────────────────────
  const startSequence = useCallback(() => {
    if (sessionStorage.getItem("tarang_landing_ghost_played") === "true") return;
    sessionStorage.setItem("tarang_landing_ghost_played", "true");

    const W  = window.innerWidth;
    const H  = window.innerHeight;
    const cx = W / 2;
    const cy = H / 2;

    // ── Phase 1: Intro — ghost rises from below screen ──────────────────────
    setGhostX(cx - 26);
    setGhostY(H + 60);          // start off-screen
    setGhostColor("#c4b5fd");
    setPhase("intro");

    // Animate upward in next frame
    requestAnimationFrame(() => {
      setGhostX(cx - 26);
      setGhostY(cy - 60);
    });

    // ── Phase 2: Begin ribbon after intro message visible ────────────────────
    setTimeout(() => {
      setPhase("ribbon");

      // Build lemniscate path
      // `a` controls the size of the figure-8
      // Use 55% of the smaller screen dimension so it fits on all screens
      const a      = Math.min(W, H) * 0.32;
      const points = buildLemniscatePath({
        cx,
        cy:    cy - 20,   // slightly above centre — avoids navbar overlap
        a,
        loops: 2.5,       // 2 full loops + half = 5 passes through centre
        steps: 800,       // path resolution
      });

      pathRef.current  = points;
      pathIdx.current  = 0;
      trailRef.current = [];

      // Start ghost at first point
      setGhostX(points[0].x - 26);
      setGhostY(points[0].y - 58);
      setGhostColor(`rgb(${RIBBON_COLORS[0].r},${RIBBON_COLORS[0].g},${RIBBON_COLORS[0].b})`);

      runRibbon();
    }, 3800);   // 3.8s intro message display time

  }, [runRibbon]);

  // ── Mount / cleanup ────────────────────────────────────────────────────────
  useEffect(() => {
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    const t = setTimeout(startSequence, 900);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resizeCanvas);
    };
  }, [startSequence, resizeCanvas]);

  if (phase === "hidden") return null;

  const isSeated  = phase === "seated";
  const showIntro = phase === "intro";

  // Animation transition varies per phase
  const transition =
    phase === "ribbon"  ? { duration: 0.05, ease: "linear"                     } :
    phase === "flying"  ? { duration: 1.1,  ease: [0.34, 1.56, 0.64, 1]        } :
    phase === "intro"   ? { duration: 1.4,  ease: [0.34, 1.56, 0.64, 1]        } :
                          { duration: 0.6,  ease: "easeOut"                     };

  return (
    <>
      {/* Canvas — ribbon trail only, pointer-events off */}
      <canvas
        ref={canvasRef}
        style={{
          position:      "fixed",
          inset:         0,
          zIndex:        8994,
          pointerEvents: "none",
        }}
      />

      {/* Ghost element */}
      <motion.div
        animate={{ x: ghostX, y: ghostY }}
        transition={transition}
        style={{
          position:      "fixed",
          left:          0,
          top:           0,
          zIndex:        8997,
          pointerEvents: isSeated ? "auto" : "none",
          cursor:        isSeated ? "pointer" : "default",
        }}
        onClick={isSeated ? () => {
          const btn = document.querySelector("[data-landing-cta]");
          if (btn) btn.click();
        } : undefined}
      >
        {/* Pulse ring when seated */}
        {isSeated && (
          <motion.div
            animate={{ scale: [1, 2.0], opacity: [0.8, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }}
            style={{
              position:      "absolute",
              inset:         "-12px",
              borderRadius:  "50%",
              border:        "2px solid #6366f1",
              pointerEvents: "none",
            }}
          />
        )}

        {/* Intro speech bubble */}
        <IntroBubble visible={showIntro} />

        {/* Seated tooltip */}
        {isSeated && <SeatedHint />}

        {/* Ghost SVG */}
        <MiniGhost color={ghostColor} />
      </motion.div>
    </>
  );
};

export default LandingGhost;
