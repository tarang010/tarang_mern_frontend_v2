// Tarang 1.0.0.1 — components/audio/NeonWaveform.jsx
// Animated neon canvas waveform — display only, not frequency data
// Speed transitions smoothly when play/pause state changes (no jarring jump)

import { useRef, useEffect } from "react";

const STATE_COLORS = {
  deep_focus:      { primary: "#00d4ff", glow: "0,212,255" },
  memory:          { primary: "#a78bfa", glow: "167,139,250" },
  calm:            { primary: "#34d399", glow: "52,211,153" },
  deep_relaxation: { primary: "#fb923c", glow: "251,146,60" },
  sleep:           { primary: "#818cf8", glow: "129,140,248" },
};

// Target speeds for idle vs playing — kept close together so the
// waveform always feels alive but playing is visibly more energetic
const SPEED_IDLE    = 0.012;  // gentle idle drift
const SPEED_PLAYING = 0.030;  // playing — noticeable but not jarring
const LERP_FACTOR   = 0.025;  // how fast speed transitions (lower = smoother)

const NeonWaveform = ({ cognitiveState = "deep_focus", isPlaying = false, height = 120 }) => {
  const canvasRef   = useRef(null);
  const frameRef    = useRef(null);
  const offsetRef   = useRef(0);
  const frameNum    = useRef(0);
  const speedRef    = useRef(SPEED_IDLE);    // current interpolated speed
  const isPlayingRef = useRef(isPlaying);    // always-current value inside draw loop

  const colors = STATE_COLORS[cognitiveState] || STATE_COLORS.deep_focus;

  // Keep ref in sync so the draw loop reads the latest value without re-mounting
  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const resize = () => {
      canvas.width  = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const draw = () => {
      const W  = canvas.width;
      const H  = canvas.height;
      const cy = H / 2;

      // ── Smoothly interpolate speed toward target ────────────────────────
      const targetSpeed = isPlayingRef.current ? SPEED_PLAYING : SPEED_IDLE;
      speedRef.current  = speedRef.current + (targetSpeed - speedRef.current) * LERP_FACTOR;
      const speed       = speedRef.current;

      // Amplitude modulator — also interpolates gently
      const targetMod = isPlayingRef.current ? 1.0 : 0.45;
      // Reuse speedRef logic inline for mod too
      if (!draw._mod) draw._mod = 0.45;
      draw._mod = draw._mod + (targetMod - draw._mod) * LERP_FACTOR;
      const mod = draw._mod;

      // Fade trail
      ctx.fillStyle = "rgba(5,9,20,0.45)";
      ctx.fillRect(0, 0, W, H);

      const drawWave = (amplitude, alpha, lineWidth) => {
        ctx.beginPath();
        ctx.lineWidth   = lineWidth;
        ctx.strokeStyle = `rgba(${colors.glow},${alpha})`;
        ctx.shadowColor = colors.primary;
        ctx.shadowBlur  = lineWidth * 8;

        for (let x = 0; x <= W; x += 2) {
          const norm = x / W;
          const sine = Math.sin(norm * Math.PI * 6 + frameNum.current * speed + offsetRef.current);
          const y    = cy
                     + sine * amplitude * mod
                     + Math.sin(frameNum.current * 0.018 + x * 0.01) * amplitude * 0.3 * mod;
          if (x === 0) ctx.moveTo(x, y);
          else         ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      };

      drawWave(H * 0.38, 0.12, 6);
      drawWave(H * 0.32, 0.30, 2.5);
      drawWave(H * 0.26, 0.85, 1.2);

      // Centre baseline
      ctx.beginPath();
      ctx.strokeStyle = `rgba(${colors.glow},0.06)`;
      ctx.lineWidth   = 1;
      ctx.moveTo(0, cy);
      ctx.lineTo(W, cy);
      ctx.stroke();

      frameNum.current  += 1;
      offsetRef.current += speed;
      frameRef.current   = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(frameRef.current);
      ro.disconnect();
    };
  }, [cognitiveState]); // only remount when color changes, NOT on isPlaying

  return (
    <canvas
      ref={canvasRef}
      style={{ width: "100%", height, display: "block" }}
    />
  );
};

export default NeonWaveform;
