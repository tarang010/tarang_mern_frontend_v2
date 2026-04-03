// Tarang 1.0.0.1 — components/common/ThemeTransition.jsx
// Cosmetic ripple overlay that plays when theme toggles.
// Theme has already switched before this runs — this is purely visual.

import { useEffect, useRef } from "react";
import { useTheme } from "../../context/ThemeContext";

const ThemeTransition = () => {
  const { transitioning, isDark, onTransitionComplete } = useTheme();
  const canvasRef = useRef(null);
  const rafRef    = useRef(null);

  useEffect(() => {
    if (!transitioning) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;

    // Ripple origin — top-right where the toggle lives
    const originX = window.innerWidth - 120;
    const originY = 28;
    const maxR    = Math.hypot(window.innerWidth, window.innerHeight);

    // Color matches the new theme's knob color
    const color = isDark ? "99,102,241" : "245,158,11";

    const DURATION = 600;
    let startTs    = null;

    const draw = (ts) => {
      if (!startTs) startTs = ts;
      const elapsed  = ts - startTs;
      const progress = Math.min(elapsed / DURATION, 1);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Cubic ease-out
      const ease = 1 - Math.pow(1 - progress, 3);
      const r    = ease * maxR;

      // Glowing ring
      const grd = ctx.createRadialGradient(
        originX, originY, Math.max(0, r - 24),
        originX, originY, r + 8
      );
      grd.addColorStop(0,    `rgba(${color},0)`);
      grd.addColorStop(0.5,  `rgba(${color},0.18)`);
      grd.addColorStop(0.85, `rgba(${color},0.55)`);
      grd.addColorStop(1,    `rgba(${color},0)`);

      ctx.beginPath();
      ctx.arc(originX, originY, r, 0, Math.PI * 2);
      ctx.strokeStyle = grd;
      ctx.lineWidth   = 8;
      ctx.shadowColor = `rgba(${color},0.4)`;
      ctx.shadowBlur  = 12;
      ctx.stroke();
      ctx.shadowBlur  = 0;

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(draw);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        onTransitionComplete();
      }
    };

    rafRef.current = requestAnimationFrame(draw);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [transitioning]);

  if (!transitioning) return null;

  return (
    <canvas
      ref={canvasRef}
      style={{
        position:      "fixed",
        inset:         0,
        zIndex:        9999,
        pointerEvents: "none",
        width:         "100vw",
        height:        "100vh",
      }}
    />
  );
};

export default ThemeTransition;
