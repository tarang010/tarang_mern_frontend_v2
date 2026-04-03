// Tarang 2.0.0 — components/analytics/ShareCard.jsx
// Fixed: field names updated for bridge v2.0.0
//   - average_score → flat_average_pct (0-1 float) with flat_average_display
//   - score_progression[n].score → .raw_score
//   - ShareCard now uses WRS as primary score if available

import { useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";

// ── Helpers ───────────────────────────────────────────────────────────────────

const cleanTitle = (raw = "") =>
  raw.replace(/\.(pdf|docx?|txt|md|pptx?|xlsx?)$/i, "")
     .replace(/_/g, " ").replace(/-/g, " ").trim();

const truncate = (str, maxLen = 48) =>
  str.length > maxLen ? str.slice(0, maxLen - 1) + "…" : str;

// Normalise 0-1 float OR already-percentage value → integer 0-100
const toPct = (val) => {
  if (val == null || isNaN(Number(val))) return 0;
  const n = Number(val);
  return Math.round(n > 1 ? n : n * 100);
};

const scoreColor = (score) =>
  score >= 80 ? "#34d399" :
  score >= 60 ? "#60a5fa" :
  score >= 40 ? "#fbbf24" : "#f87171";

const scoreLabel = (score) =>
  score >= 80 ? "Excellent" :
  score >= 60 ? "Good" :
  score >= 40 ? "Fair" : "Keep practising";

const curveIcon  = { improving: "↗", declining: "↘", stable: "→", variable: "⟳" };
const curveColor = { improving: "#34d399", declining: "#f87171", stable: "#60a5fa", variable: "#fbbf24" };

// ── Visual card ───────────────────────────────────────────────────────────────

const CardVisual = ({ cardRef, analytics, userName }) => {
  const s = analytics.summary;

  // Use WRS if available, else flat average — both may be 0-1 or already %
  const primaryScore = s.wrs != null
    ? toPct(s.wrs)
    : toPct(s.flat_average_pct ?? s.average_score_pct ?? 0);

  const primaryDisplay = s.wrs_display ?? s.flat_average_display ??
    s.average_score_display ?? `${primaryScore}%`;

  const title   = truncate(cleanTitle(analytics.document_title || "Document"), 50);
  const color   = scoreColor(primaryScore);
  const isWRS   = s.wrs != null;

  // Score progression — bridge v2.0.0: raw_score field
  const prog = (analytics.score_progression || []).map((p) => ({
    session: p.session,
    score: p.raw_score ?? p.score ?? 0,
  }));

  return (
    <div
      ref={cardRef}
      style={{
        width: "100%", maxWidth: "560px",
        aspectRatio: "1200 / 630",
        background: "#050914",
        borderRadius: "16px",
        border: "1px solid rgba(99,102,241,0.3)",
        position: "relative", overflow: "hidden",
        fontFamily: "'Inter', system-ui, sans-serif",
        boxShadow: "0 0 0 1px rgba(99,102,241,0.15), 0 24px 64px rgba(0,0,0,0.6)",
      }}
    >
      {/* Background rings */}
      <div style={{
        position: "absolute", top: "-40%", right: "-15%",
        width: "60%", paddingBottom: "60%", borderRadius: "50%",
        border: `1px solid ${color}22`, pointerEvents: "none",
      }} />
      <div style={{
        position: "absolute", top: "-30%", right: "-10%",
        width: "45%", paddingBottom: "45%", borderRadius: "50%",
        border: `1px solid ${color}18`, pointerEvents: "none",
      }} />

      {/* Glow blob */}
      <div style={{
        position: "absolute", top: "10%", right: "8%",
        width: "180px", height: "180px", borderRadius: "50%",
        background: `radial-gradient(circle, ${color}28 0%, transparent 70%)`,
        pointerEvents: "none",
      }} />

      {/* Content */}
      <div style={{
        position: "absolute", inset: 0,
        padding: "clamp(16px, 4%, 28px)",
        display: "flex", flexDirection: "column", justifyContent: "space-between",
      }}>

        {/* Top row */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{
              width: "28px", height: "28px", borderRadius: "8px",
              background: "rgba(99,102,241,0.2)", border: "1px solid rgba(99,102,241,0.5)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#6366f1" }} />
            </div>
            <span style={{ fontSize: "13px", fontWeight: 600, color: "#e2e8f0", letterSpacing: "0.03em" }}>
              Tarang
            </span>
          </div>

          <div style={{
            background: `${color}18`, border: `1px solid ${color}55`,
            borderRadius: "999px", padding: "4px 12px",
            fontSize: "11px", fontWeight: 600, color, letterSpacing: "0.06em", textTransform: "uppercase",
          }}>
            {scoreLabel(primaryScore)}
          </div>
        </div>

        {/* Middle */}
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "12px" }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: "4px", marginBottom: "10px" }}>
              <span style={{
                fontSize: "clamp(44px, 10vw, 68px)",
                fontWeight: 300, color, lineHeight: 1, letterSpacing: "-0.03em",
              }}>
                {primaryScore}
              </span>
              <span style={{ fontSize: "22px", color: `${color}99`, fontWeight: 300 }}>%</span>
            </div>

            <p style={{ fontSize: "clamp(12px, 2.2vw, 15px)", color: "#94a3b8", margin: "0 0 6px", lineHeight: 1.4 }}>
              {isWRS ? "Retention score for" : "I recalled"}{" "}
              {!isWRS && <span style={{ color: "#e2e8f0", fontWeight: 500 }}>{primaryScore}%</span>}
              {!isWRS && " of"}
            </p>

            <p style={{
              fontSize: "clamp(14px, 2.8vw, 18px)", fontWeight: 600,
              color: "#f1f5f9", margin: "0 0 8px", lineHeight: 1.3, wordBreak: "break-word",
            }}>
              "{title}"
            </p>

            {isWRS && (
              <p style={{ fontSize: "11px", color: "#475569", marginBottom: "6px" }}>
                {s.wrs_label} · weighted for difficulty
              </p>
            )}

            <p style={{ fontSize: "11px", color: "#475569", margin: 0 }}>
              Neuro-acoustic learning · Tarang
            </p>
          </div>

          {/* Session bars */}
          {prog.length > 0 && (
            <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", gap: "6px", minWidth: "80px" }}>
              {prog.map((p) => {
                const pct = Math.max(2, p.score);
                const c   = scoreColor(p.score);
                return (
                  <div key={p.session} style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontSize: "10px", color: "#475569", width: "20px", flexShrink: 0 }}>
                      S{p.session}
                    </span>
                    <div style={{
                      flex: 1, height: "6px", background: "rgba(255,255,255,0.08)",
                      borderRadius: "3px", overflow: "hidden",
                    }}>
                      <div style={{ width: `${pct}%`, height: "100%", background: c, borderRadius: "3px" }} />
                    </div>
                    <span style={{ fontSize: "10px", color: c, width: "30px", textAlign: "right", flexShrink: 0 }}>
                      {Math.round(p.score)}%
                    </span>
                  </div>
                );
              })}
              <p style={{ fontSize: "9px", color: "#334155", margin: "4px 0 0", textAlign: "right" }}>
                3 sessions
              </p>
            </div>
          )}
        </div>

        {/* Bottom */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{
              width: "26px", height: "26px", borderRadius: "50%",
              background: "rgba(99,102,241,0.2)", border: "1px solid rgba(99,102,241,0.35)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "10px", fontWeight: 700, color: "#6366f1",
            }}>
              {userName?.[0]?.toUpperCase() || "U"}
            </div>
            <span style={{ fontSize: "12px", color: "#64748b" }}>
              {userName || "Tarang user"}
            </span>
          </div>

          {s.learning_curve && (
            <div style={{
              display: "flex", alignItems: "center", gap: "5px",
              background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "8px", padding: "4px 10px",
            }}>
              <span style={{ fontSize: "12px", color: curveColor[s.learning_curve] || "#94a3b8" }}>
                {curveIcon[s.learning_curve] || "→"}
              </span>
              <span style={{ fontSize: "11px", color: "#64748b", textTransform: "capitalize" }}>
                {s.learning_curve}
              </span>
            </div>
          )}

          <span style={{ fontSize: "10px", color: "#1e293b", letterSpacing: "0.04em" }}>
            tarang.app
          </span>
        </div>
      </div>
    </div>
  );
};

// ── Share buttons ─────────────────────────────────────────────────────────────

const ShareButtons = ({ analytics, onDownload, downloading }) => {
  const [copied, setCopied] = useState(false);
  const s = analytics.summary;

  const primaryScore = s.wrs != null
    ? toPct(s.wrs)
    : toPct(s.flat_average_pct ?? s.average_score_pct ?? 0);

  const title     = truncate(cleanTitle(analytics.document_title || "Document"), 40);
  const shareText = `I just scored ${primaryScore}% on "${title}" using Tarang — neuro-acoustic learning that actually sticks! 🧠🎧`;
  const shareUrl  = window.location.href;

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const el = document.createElement("textarea");
      el.value = shareUrl;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }, [shareUrl]);

  const open = (url) => window.open(url, "_blank", "noopener,noreferrer");

  const btnBase = {
    display: "flex", alignItems: "center", gap: "7px",
    padding: "9px 14px", borderRadius: "9px",
    fontSize: "13px", fontWeight: 500, cursor: "pointer",
    transition: "all 0.18s", border: "1px solid var(--border)",
    background: "var(--bg3)", color: "var(--text)", whiteSpace: "nowrap",
  };

  return (
    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>

      {/* Download */}
      <button
        onClick={onDownload}
        disabled={downloading}
        style={{ ...btnBase, background: "var(--accent)", borderColor: "var(--accent)", color: "#fff", opacity: downloading ? 0.7 : 1 }}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="7 10 12 15 17 10"/>
          <line x1="12" y1="15" x2="12" y2="3"/>
        </svg>
        {downloading ? "Saving…" : "Save image"}
      </button>

      {/* X / Twitter */}
      <button
        onClick={() => open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`)}
        style={btnBase}
        onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#1d9bf0"; e.currentTarget.style.color = "#1d9bf0"; }}
        onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text)"; }}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.737-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
        </svg>
        Post on X
      </button>

      {/* WhatsApp */}
      <button
        onClick={() => open(`https://wa.me/?text=${encodeURIComponent(shareText + "\n" + shareUrl)}`)}
        style={btnBase}
        onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#25d366"; e.currentTarget.style.color = "#25d366"; }}
        onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text)"; }}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
        </svg>
        WhatsApp
      </button>

      {/* LinkedIn */}
      <button
        onClick={() => open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`)}
        style={btnBase}
        onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#0a66c2"; e.currentTarget.style.color = "#0a66c2"; }}
        onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text)"; }}
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z"/>
          <circle cx="4" cy="4" r="2"/>
        </svg>
        LinkedIn
      </button>

      {/* Copy link */}
      <button
        onClick={handleCopy}
        style={{
          ...btnBase,
          borderColor: copied ? "rgba(52,211,153,0.5)" : "var(--border)",
          color:       copied ? "#34d399" : "var(--text)",
          background:  copied ? "rgba(52,211,153,0.1)" : "var(--bg3)",
        }}
      >
        {copied ? (
          <>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
            Copied!
          </>
        ) : (
          <>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <rect x="9" y="9" width="13" height="13" rx="2"/>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
            </svg>
            Copy link
          </>
        )}
      </button>
    </div>
  );
};

// ── Main ShareCard ────────────────────────────────────────────────────────────

const ShareCard = ({ analytics, userName }) => {
  const cardRef = useRef(null);
  const [downloading, setDownloading] = useState(false);
  const [h2cError,    setH2cError]    = useState(false);

  const handleDownload = useCallback(async () => {
    if (!cardRef.current) return;
    setDownloading(true);
    setH2cError(false);
    try {
      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(cardRef.current, {
        scale: 2, useCORS: true, backgroundColor: "#050914", logging: false,
      });
      const s      = analytics.summary;
      const score  = s.wrs != null ? toPct(s.wrs) : toPct(s.flat_average_pct ?? s.average_score_pct ?? 0);
      const title  = cleanTitle(analytics.document_title || "achievement");
      const link   = document.createElement("a");
      link.download = `tarang-${title.slice(0, 20).replace(/\s+/g, "-")}-${score}pct.png`;
      link.href     = canvas.toDataURL("image/png");
      link.click();
    } catch (err) {
      console.error("html2canvas failed:", err);
      setH2cError(true);
    } finally {
      setDownloading(false);
    }
  }, [analytics]);

  if (!analytics?.summary) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0  }}
      transition={{ duration: 0.5, delay: 0.7 }}
    >
      <div style={{ marginBottom: "16px" }}>
        <p className="section-label">Share your achievement</p>
        <p style={{ fontSize: "12px", color: "var(--muted)", marginTop: "4px" }}>
          You earned it — let people know.
        </p>
      </div>

      <motion.div
        whileHover={{ y: -3 }}
        transition={{ duration: 0.2 }}
        style={{ marginBottom: "14px", display: "inline-block", width: "100%", maxWidth: "560px" }}
      >
        <CardVisual cardRef={cardRef} analytics={analytics} userName={userName} />
      </motion.div>

      {h2cError && (
        <p style={{ fontSize: "12px", color: "var(--warn-text, #fbbf24)", marginBottom: "10px" }}>
          Image download unavailable — try copying the link instead.
        </p>
      )}

      <ShareButtons analytics={analytics} onDownload={handleDownload} downloading={downloading} />
    </motion.div>
  );
};

export default ShareCard;
