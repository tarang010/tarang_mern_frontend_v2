// Tarang 1.0.0.1 — pages/LandingPage.jsx
// Public landing page — no auth required
// Dark, editorial, neuro-futuristic aesthetic

import { useEffect, useRef, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, useInView } from "framer-motion";

// ── Animated counter ──────────────────────────────────────────────────────────
const Counter = ({ to, suffix = "", duration = 2000 }) => {
  const [val, setVal]   = useState(0);
  const ref             = useRef(null);
  const inView          = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const ease     = 1 - Math.pow(1 - progress, 3);
      setVal(Math.round(ease * to));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [inView, to, duration]);

  return <span ref={ref}>{val.toLocaleString()}{suffix}</span>;
};

// ── Fade-in section wrapper ───────────────────────────────────────────────────
const FadeIn = ({ children, delay = 0, className = "" }) => (
  <motion.div
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-60px" }}
    transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    className={className}
  >
    {children}
  </motion.div>
);

// ── Neon canvas waveform (decorative) ────────────────────────────────────────
const HeroWave = () => {
  const canvasRef = useRef(null);
  const rafRef    = useRef(null);
  const frame     = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const resize = () => {
      canvas.width  = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      const W = canvas.width, H = canvas.height, cy = H / 2;
      ctx.fillStyle = "rgba(5,9,20,0.3)";
      ctx.fillRect(0, 0, W, H);

      [
        { amp: H * 0.30, alpha: 0.08, lw: 8,   glow: "0,212,255"   },
        { amp: H * 0.24, alpha: 0.20, lw: 3,    glow: "0,212,255"   },
        { amp: H * 0.18, alpha: 0.70, lw: 1.5,  glow: "0,212,255"   },
        { amp: H * 0.10, alpha: 0.15, lw: 5,    glow: "99,102,241"  },
        { amp: H * 0.08, alpha: 0.50, lw: 1,    glow: "99,102,241"  },
      ].forEach(({ amp, alpha, lw, glow }) => {
        ctx.beginPath();
        ctx.strokeStyle = `rgba(${glow},${alpha})`;
        ctx.lineWidth   = lw;
        for (let x = 0; x <= W; x += 2) {
          const t = x / W;
          const y = cy
            + Math.sin(t * Math.PI * 5 + frame.current * 0.018) * amp
            + Math.sin(t * Math.PI * 2 + frame.current * 0.009) * amp * 0.4;
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      });

      frame.current  += 1;
      rafRef.current  = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: "100%", height: "100%", display: "block" }}
    />
  );
};

// ── Main landing page ─────────────────────────────────────────────────────────
const LandingPage = () => {
  const navigate = useNavigate();

  const cogModes = [
    { key: "deep_focus",      label: "Deep Focus",              color: "#00d4ff", desc: "Sustained attention for complex study material." },
    { key: "memory",          label: "Memory",                  color: "#a78bfa", desc: "Optimised for information encoding and recall." },
    { key: "calm",            label: "Calm",                    color: "#34d399", desc: "Relaxed alertness — reduces test anxiety." },
    { key: "deep_relaxation", label: "Deep Relaxation",         color: "#fb923c", desc: "Creative thinking and associative learning." },
    { key: "sleep",           label: "Sleep",                   color: "#818cf8", desc: "Pre-sleep review for overnight consolidation." },
  ];

  const facts = [
    { stat: 70,  suffix: "%", label: "of new information is forgotten within 24 hours without review" },
    { stat: 3,   suffix: "×", label: "more retention with spaced repetition vs re-reading" },
    { stat: 86,  suffix: "B", label: "neurons in the human brain — each one a learning opportunity" },
    { stat: 1839, suffix: "", label: "year binaural beats were first discovered by Heinrich Wilhelm Dove" },
  ];

  const steps = [
    { n: "01", title: "Upload your document",  desc: "PDF, DOCX, TXT or MD — any study material you want to learn." },
    { n: "02", title: "Listen with purpose",   desc: "Your content is converted to audio with neuro-acoustic enhancement. Use headphones." },
    { n: "03", title: "Three recall sessions", desc: "Easy → Medium → Hard, spaced over hours. Each one pushes deeper retention." },
    { n: "04", title: "Track your progress",   desc: "Analytics reveal your weak areas and learning curve across every session." },
  ];

  return (
    <div style={{ background: "#050914", color: "#e2e8f0", fontFamily: "'Segoe UI', system-ui, sans-serif", minHeight: "100vh", overflowX: "hidden" }}>

      {/* ── Top Navbar ── */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 50, borderBottom: "1px solid rgba(30,41,59,0.6)", backdropFilter: "blur(12px)", background: "rgba(5,9,20,0.8)" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "0 1.5rem", height: "56px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {/* Brand */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ width: "28px", height: "28px", borderRadius: "8px", background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#6366f1" }} />
            </div>
            <span style={{ fontWeight: 600, fontSize: "15px", letterSpacing: "0.02em", color: "#f1f5f9" }}>Tarang</span>
            <span style={{ fontSize: "11px", color: "#475569", fontFamily: "monospace" }}>2.0.1</span>
          </div>

          {/* Nav links */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <Link to="/about" style={{ fontSize: "13px", color: "#94a3b8", textDecoration: "none", padding: "6px 12px", borderRadius: "8px", transition: "color 0.2s" }}
                  onMouseEnter={e => e.target.style.color="#e2e8f0"}
                  onMouseLeave={e => e.target.style.color="#94a3b8"}>
              About
            </Link>
            <button
              onClick={() => navigate("/auth")}
              style={{ fontSize: "13px", color: "#94a3b8", background: "transparent", border: "1px solid rgba(30,41,59,0.8)", borderRadius: "8px", padding: "6px 16px", cursor: "pointer", transition: "all 0.2s" }}
              onMouseEnter={e => { e.target.style.borderColor="#6366f1"; e.target.style.color="#e2e8f0"; }}
              onMouseLeave={e => { e.target.style.borderColor="rgba(30,41,59,0.8)"; e.target.style.color="#94a3b8"; }}
            >
              Sign in
            </button>
            <button
              onClick={() => navigate("/auth")}
              style={{ fontSize: "13px", color: "#fff", background: "#6366f1", border: "none", borderRadius: "8px", padding: "6px 18px", cursor: "pointer", fontWeight: 500, transition: "background 0.2s" }}
              onMouseEnter={e => e.target.style.background="#818cf8"}
              onMouseLeave={e => e.target.style.background="#6366f1"}
            >
              Get started
            </button>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden", paddingTop: "56px" }}>

        {/* Waveform background */}
        <div style={{ position: "absolute", inset: 0, opacity: 0.6 }}>
          <HeroWave />
        </div>

        {/* Radial glow */}
        <div style={{ position: "absolute", top: "40%", left: "50%", transform: "translate(-50%,-50%)", width: "600px", height: "400px", background: "radial-gradient(ellipse, rgba(99,102,241,0.12) 0%, transparent 70%)", pointerEvents: "none" }} />

        <div style={{ position: "relative", zIndex: 1, textAlign: "center", padding: "0 1.5rem", maxWidth: "780px" }}>
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", border: "1px solid rgba(0,212,255,0.25)", borderRadius: "999px", padding: "5px 14px", marginBottom: "28px", background: "rgba(0,212,255,0.06)" }}>
              <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#00d4ff", animation: "pulse 2s ease-in-out infinite" }} />
              <span style={{ fontSize: "11px", letterSpacing: "0.15em", textTransform: "uppercase", color: "#00d4ff" }}>Neuro-Acoustic Learning</span>
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            style={{ fontSize: "clamp(2.4rem, 6vw, 4.2rem)", fontWeight: 300, lineHeight: 1.12, letterSpacing: "-0.02em", color: "#f1f5f9", marginBottom: "20px" }}
          >
            Learn deeper.<br />
            <span style={{ color: "#6366f1" }}>Remember longer.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            style={{ fontSize: "1.05rem", lineHeight: 1.7, color: "#94a3b8", marginBottom: "36px", maxWidth: "540px", margin: "0 auto 36px" }}
          >
            Upload any document. Tarang converts it into a cognitively
            enhanced audio session and guides you through three scientifically
            spaced recall tests — so what you learn today stays with you.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}
          >
            <button
              onClick={() => navigate("/auth")}
              style={{ padding: "12px 32px", borderRadius: "10px", background: "#6366f1", color: "#fff", fontWeight: 600, fontSize: "14px", border: "none", cursor: "pointer", letterSpacing: "0.02em", transition: "all 0.2s" }}
              onMouseEnter={e => e.target.style.background="#818cf8"}
              onMouseLeave={e => e.target.style.background="#6366f1"}
            >
              Start learning free
            </button>
            <button
              onClick={() => navigate("/about")}
              style={{ padding: "12px 28px", borderRadius: "10px", background: "transparent", color: "#94a3b8", fontSize: "14px", border: "1px solid rgba(30,41,59,1)", cursor: "pointer", transition: "all 0.2s" }}
              onMouseEnter={e => { e.target.style.borderColor="#6366f1"; e.target.style.color="#e2e8f0"; }}
              onMouseLeave={e => { e.target.style.borderColor="rgba(30,41,59,1)"; e.target.style.color="#94a3b8"; }}
            >
              How it works
            </button>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            style={{ fontSize: "11px", color: "#334155", marginTop: "20px", letterSpacing: "0.05em" }}
          >
            ⚠ Use headphones for the full neuro-acoustic experience
          </motion.p>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          style={{ position: "absolute", bottom: "32px", left: "50%", transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: "6px" }}
        >
          <span style={{ fontSize: "10px", color: "#334155", letterSpacing: "0.1em", textTransform: "uppercase" }}>Scroll</span>
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
            style={{ width: "1px", height: "28px", background: "linear-gradient(to bottom, #334155, transparent)" }}
          />
        </motion.div>
      </section>

      {/* ── Stats bar ── */}
      <section style={{ borderTop: "1px solid #1e293b", borderBottom: "1px solid #1e293b", padding: "48px 1.5rem" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "32px", textAlign: "center" }}>
          {facts.map((f, i) => (
            <FadeIn key={f.label} delay={i * 0.08}>
              <p style={{ fontSize: "2.6rem", fontWeight: 300, color: "#6366f1", letterSpacing: "-0.02em", marginBottom: "6px" }}>
                <Counter to={f.stat} suffix={f.suffix} />
              </p>
              <p style={{ fontSize: "12px", color: "#475569", lineHeight: 1.5, maxWidth: "160px", margin: "0 auto" }}>{f.label}</p>
            </FadeIn>
          ))}
        </div>
      </section>

      {/* ── How it works ── */}
      <section style={{ padding: "96px 1.5rem" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto" }}>
          <FadeIn>
            <p style={{ fontSize: "11px", letterSpacing: "0.2em", textTransform: "uppercase", color: "#6366f1", marginBottom: "12px", textAlign: "center" }}>The process</p>
            <h2 style={{ fontSize: "clamp(1.6rem, 4vw, 2.6rem)", fontWeight: 300, textAlign: "center", color: "#f1f5f9", marginBottom: "64px", letterSpacing: "-0.02em" }}>
              Four steps to lasting knowledge
            </h2>
          </FadeIn>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "24px" }}>
            {steps.map((s, i) => (
              <FadeIn key={s.n} delay={i * 0.1}>
                <div style={{ padding: "28px 24px", borderRadius: "12px", border: "1px solid #1e293b", background: "#0d1526", height: "100%" }}>
                  <p style={{ fontSize: "13px", fontFamily: "monospace", color: "#334155", marginBottom: "14px", letterSpacing: "0.05em" }}>{s.n}</p>
                  <p style={{ fontSize: "15px", fontWeight: 500, color: "#e2e8f0", marginBottom: "10px", lineHeight: 1.3 }}>{s.title}</p>
                  <p style={{ fontSize: "13px", color: "#64748b", lineHeight: 1.65 }}>{s.desc}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── Cognitive modes ── */}
      <section style={{ padding: "0 1.5rem 96px" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto" }}>
          <FadeIn>
            <p style={{ fontSize: "11px", letterSpacing: "0.2em", textTransform: "uppercase", color: "#6366f1", marginBottom: "12px", textAlign: "center" }}>Cognitive modes</p>
            <h2 style={{ fontSize: "clamp(1.6rem, 4vw, 2.6rem)", fontWeight: 300, textAlign: "center", color: "#f1f5f9", marginBottom: "12px", letterSpacing: "-0.02em" }}>
              Tune your brain state
            </h2>
            <p style={{ fontSize: "13px", color: "#475569", textAlign: "center", marginBottom: "48px", maxWidth: "480px", margin: "0 auto 48px" }}>
              Every session is enhanced with a binaural frequency matched to
              your intended mental state. Choose what you need.
            </p>
          </FadeIn>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "16px" }}>
            {cogModes.map((m, i) => (
              <FadeIn key={m.key} delay={i * 0.07}>
                <div style={{ padding: "20px", borderRadius: "10px", border: `1px solid ${m.color}22`, background: `${m.color}08`, display: "flex", alignItems: "flex-start", gap: "14px" }}>
                  <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: m.color, flexShrink: 0, marginTop: "4px" }} />
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
                      <p style={{ fontSize: "14px", fontWeight: 500, color: "#e2e8f0" }}>{m.label}</p>
                      <span style={{ fontSize: "11px", fontFamily: "monospace", color: m.color, background: `${m.color}18`, padding: "2px 8px", borderRadius: "999px" }}>{m.hz} {m.band}</span>
                    </div>
                    <p style={{ fontSize: "12px", color: "#64748b", lineHeight: 1.55 }}>{m.desc}</p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── Brain facts strip ── */}
      <section style={{ background: "#0d1526", borderTop: "1px solid #1e293b", borderBottom: "1px solid #1e293b", padding: "56px 1.5rem" }}>
        <div style={{ maxWidth: "860px", margin: "0 auto" }}>
          <FadeIn>
            <p style={{ fontSize: "11px", letterSpacing: "0.2em", textTransform: "uppercase", color: "#475569", marginBottom: "28px", textAlign: "center" }}>Did you know</p>
          </FadeIn>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "20px" }}>
            {[
              "The hippocampus converts short-term memory to long-term memory during sleep — reviewing before bed significantly improves retention.",
              "Active recall (testing yourself) is 3× more effective than re-reading the same material passively.",
              "The forgetting curve is steep: without review, 70% of new information is lost within 24 hours.",
              "Spaced repetition — reviewing at increasing intervals — is among the most evidence-backed learning techniques in cognitive science.",
            ].map((fact, i) => (
              <FadeIn key={i} delay={i * 0.07}>
                <div style={{ padding: "18px 20px", borderRadius: "10px", border: "1px solid #1e293b", background: "#111827" }}>
                  <p style={{ fontSize: "12px", color: "#64748b", lineHeight: 1.7 }}>
                    <span style={{ color: "#6366f1", marginRight: "6px" }}>—</span>{fact}
                  </p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding: "96px 1.5rem", textAlign: "center" }}>
        <FadeIn>
          <h2 style={{ fontSize: "clamp(1.8rem, 5vw, 3rem)", fontWeight: 300, color: "#f1f5f9", marginBottom: "16px", letterSpacing: "-0.02em" }}>
            Ready to learn the way<br />your brain was designed to?
          </h2>
          <p style={{ fontSize: "14px", color: "#64748b", marginBottom: "36px" }}>
            Free to use. Upload your first document today.
          </p>
          <button
            onClick={() => navigate("/auth")}
            style={{ padding: "14px 40px", borderRadius: "10px", background: "#6366f1", color: "#fff", fontWeight: 600, fontSize: "15px", border: "none", cursor: "pointer", letterSpacing: "0.02em", transition: "background 0.2s" }}
            onMouseEnter={e => e.target.style.background="#818cf8"}
            onMouseLeave={e => e.target.style.background="#6366f1"}
          >
            Get started — it's free
          </button>
        </FadeIn>
      </section>

      {/* ── Footer ── */}
      <footer style={{ borderTop: "1px solid #1e293b", padding: "48px 1.5rem 32px", background: "#050914" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: "40px", marginBottom: "48px" }}>

            {/* Brand column */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "14px" }}>
                <div style={{ width: "26px", height: "26px", borderRadius: "7px", background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <div style={{ width: "9px", height: "9px", borderRadius: "50%", background: "#6366f1" }} />
                </div>
                <span style={{ fontWeight: 600, fontSize: "14px", color: "#f1f5f9" }}>Tarang</span>
              </div>
              <p style={{ fontSize: "12px", color: "#475569", lineHeight: 1.7, maxWidth: "280px" }}>
                A neuro-acoustic learning platform combining audio-based
                content delivery with spaced repetition recall. Built for
                students and lifelong learners.
              </p>
              <p style={{ fontSize: "11px", color: "#334155", marginTop: "14px", fontFamily: "monospace" }}>
                v2.0.1 — Neuro-Acoustic Learning
              </p>
            </div>

            {/* Navigate column */}
            <div>
              <p style={{ fontSize: "11px", letterSpacing: "0.15em", textTransform: "uppercase", color: "#334155", marginBottom: "14px" }}>Navigate</p>
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {[
                  { label: "Home",       to: "/" },
                  { label: "About",      to: "/about" },
                  { label: "Sign in",    to: "/auth" },
                  { label: "Dashboard",  to: "/dashboard" },
                ].map((l) => (
                  <Link key={l.label} to={l.to}
                        style={{ fontSize: "13px", color: "#475569", textDecoration: "none", transition: "color 0.2s" }}
                        onMouseEnter={e => e.target.style.color="#e2e8f0"}
                        onMouseLeave={e => e.target.style.color="#475569"}>
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Contact column */}
            <div>
              <p style={{ fontSize: "11px", letterSpacing: "0.15em", textTransform: "uppercase", color: "#334155", marginBottom: "14px" }}>Contact</p>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <div>
                  {/* <p style={{ fontSize: "11px", color: "#334155", marginBottom: "4px", textTransform: "uppercase", letterSpacing: "0.1em" }}>General enquiries</p> */}
                  <a href="mailto:tarang.termoid@gmail.com"
                     style={{ fontSize: "13px", color: "#6366f1", textDecoration: "none", transition: "color 0.2s" }}
                     onMouseEnter={e => e.target.style.color="#818cf8"}
                     onMouseLeave={e => e.target.style.color="#6366f1"}>
                    eMail Tarang
                  </a>
                </div>
                {/* <div>
                  <p style={{ fontSize: "11px", color: "#334155", marginBottom: "4px", textTransform: "uppercase", letterSpacing: "0.1em" }}>Collaborate with us</p>
                  <a href="mailto:collab@tarang.app"
                     style={{ fontSize: "13px", color: "#6366f1", textDecoration: "none", transition: "color 0.2s" }}
                     onMouseEnter={e => e.target.style.color="#818cf8"}
                     onMouseLeave={e => e.target.style.color="#6366f1"}>
                    collab@tarang.app
                  </a>
                  <p style={{ fontSize: "11px", color: "#334155", marginTop: "4px", lineHeight: 1.5 }}>
                    Interested in contributing or partnering? We're open to hobbyist collaborators.
                  </p>
                </div> */}
              </div>
            </div>
          </div>

          {/* Bottom bar */}
          <div style={{ borderTop: "1px solid #1e293b", paddingTop: "20px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
            <p style={{ fontSize: "11px", color: "#334155" }}>
              © {new Date().getFullYear()} Tarang. All rights reserved.
            </p>
            <div style={{ display: "flex", gap: "20px" }}>
              <p style={{ fontSize: "11px", color: "#1e293b" }}>
                Use headphones · Not a medical device · Individual results vary
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Pulse keyframe */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.4; transform: scale(0.85); }
        }
      `}</style>
    </div>
  );
};

export default LandingPage;
