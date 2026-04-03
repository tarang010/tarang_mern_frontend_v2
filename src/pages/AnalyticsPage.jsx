// Tarang 2.0.0 — pages/AnalyticsPage.jsx
// Fixed field names to match bridge v2.0.0 analytics output:
//   - score_progression uses raw_score not score
//   - average score field is flat_average_pct (0-1) or average_score_pct
//   - retention_decay is an object {s1_to_s2, s2_to_s3}, not a single number
//   - wrs is a 0-1 float, wrs_display is already the string

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import PageLayout from "../components/layout/PageLayout";
import ShareCard from "../components/analytics/ShareCard";
import { useAuth } from "../context/AuthContext";
import { getAnalytics } from "../api/analytics";

const CURVE_ICON  = { improving: "▲", declining: "▼", stable: "→", variable: "~" };
const CURVE_COLOR = {
  improving: "#34d399",
  declining: "#f87171",
  stable:    "#60a5fa",
  variable:  "#fbbf24",
};

// ── Score bar ─────────────────────────────────────────────────────────────────
const ScoreBar = ({ label, score, sublabel, delay = 0 }) => {
  const color =
    score >= 80 ? "#34d399" :
    score >= 60 ? "#60a5fa" :
    score >= 40 ? "#fbbf24" : "#f87171";

  return (
    <div style={{ marginBottom: "16px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px", gap: "8px" }}>
        <div>
          <span style={{ fontSize: "13px", color: "var(--muted)" }}>{label}</span>
          {sublabel && (
            <span style={{ fontSize: "11px", color: "var(--muted)", opacity: 0.6, marginLeft: "6px" }}>
              {sublabel}
            </span>
          )}
        </div>
        <span style={{ fontSize: "13px", fontWeight: 500, color, flexShrink: 0 }}>{score}%</span>
      </div>
      <div style={{ height: "8px", borderRadius: "999px", overflow: "hidden", background: "var(--bg3)" }}>
        <motion.div
          style={{ height: "100%", borderRadius: "999px", background: color }}
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 0.8, delay, ease: "easeOut" }}
        />
      </div>
    </div>
  );
};

// ── WRS colour ────────────────────────────────────────────────────────────────
const wrsColor = (wrs) => {
  if (wrs == null) return "var(--muted)";
  const pct = wrs > 1 ? wrs : wrs * 100;
  if (pct >= 75) return "#34d399";
  if (pct >= 55) return "#60a5fa";
  if (pct >= 40) return "#fbbf24";
  return "#f87171";
};

// ── Normalise score to 0-100 ──────────────────────────────────────────────────
const toPercent = (val) => {
  if (val == null || isNaN(Number(val))) return 0;
  const n = Number(val);
  // if value is already a percentage (>1), use as-is; if 0-1 float, multiply
  return n > 1 ? Math.round(n * 10) / 10 : Math.round(n * 1000) / 10;
};

const AnalyticsPage = () => {
  const { docId } = useParams();
  const navigate  = useNavigate();
  const { user }  = useAuth();

  const [analytics, setAnalytics] = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState("");

  useEffect(() => {
    const load = async (forceRefresh = false) => {
      try {
        const res = await getAnalytics(docId, forceRefresh);
        const analyticsData = res?.data?.analytics ?? res?.analytics ?? res?.data ?? res;
        if (!analyticsData?.summary) {
          if (!forceRefresh) return load(true);
          setError("Analytics data incomplete. Please complete all 3 sessions first.");
          return;
        }
        setAnalytics(analyticsData);
      } catch (e) {
        setError(
          e.response?.data?.error ||
          e.message ||
          "Analytics not available yet. Complete all 3 sessions first."
        );
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [docId]);

  if (loading) return (
    <PageLayout>
      <div style={{ textAlign: "center", padding: "80px 0", fontSize: "14px", color: "var(--muted)" }}>
        Loading analytics...
      </div>
    </PageLayout>
  );

  if (error) return (
    <PageLayout>
      <div style={{ maxWidth: "480px", margin: "48px auto", padding: "40px 24px", textAlign: "center" }}
           className="card">
        <p style={{ color: "var(--muted)", marginBottom: "16px", fontSize: "14px" }}>{error}</p>
        <button onClick={() => navigate(-1)} className="btn-ghost" style={{ fontSize: "13px" }}>
          Go back
        </button>
      </div>
    </PageLayout>
  );

  const s = analytics.summary;

  // ── Resolve score fields — bridge v2.0.0 uses flat_average_pct (0-1 float)
  const flatAvgPct    = s.flat_average_pct     ?? s.average_score_pct ?? 0;
  const flatAvgScore  = toPercent(flatAvgPct);
  const flatAvgDisplay = s.flat_average_display ?? s.average_score_display ?? `${flatAvgScore}%`;

  // WRS — 0-1 float; display string already formatted
  const wrsPct        = s.wrs != null ? toPercent(s.wrs) : null;
  const wrsDisplay    = s.wrs_display ?? (wrsPct != null ? `${wrsPct}%` : null);
  const wrsLabelText  = s.wrs_label ?? "Weighted retention";
  const hasWRS        = wrsPct != null;

  // Retention decay — bridge returns {s1_to_s2, s2_to_s3} object
  const retDecay      = s.retention_decay;
  const decayS1S2     = retDecay?.s1_to_s2 != null ? Math.round(retDecay.s1_to_s2 * 100) : null;
  const decayS2S3     = retDecay?.s2_to_s3 != null ? Math.round(retDecay.s2_to_s3 * 100) : null;

  // Bonuses — bridge returns object {key: value}, not array
  const bonusesObj    = s.bonuses_earned ?? {};
  const bonusEntries  = Object.entries(bonusesObj);

  // Score progression — bridge v2.0.0 uses raw_score not score
  const prog = (analytics.score_progression || []).map((p) => ({
    ...p,
    displayScore: p.raw_score ?? p.score ?? 0,
    normScore:    p.normalised_score ?? null,
  }));

  const curveColor = CURVE_COLOR[s.learning_curve] || "var(--muted)";

  return (
    <PageLayout>
      <div style={{ maxWidth: "720px", margin: "0 auto", padding: "0 0 40px" }}>

        {/* ── Header ── */}
        <div style={{ marginBottom: "28px" }}>
          <p className="section-label">Analytics Report</p>
          <h1 style={{ fontSize: "clamp(20px, 4vw, 26px)", fontWeight: 300, color: "var(--text)", marginBottom: "6px" }}>
            {analytics.document_title}
          </h1>
          <p style={{ fontSize: "13px", color: "var(--muted)" }}>
            All 3 sessions complete · Answers unlocked
          </p>
        </div>

        {/* ── Summary cards ── */}
        <div style={{
          display: "grid",
          gridTemplateColumns: hasWRS
            ? "repeat(auto-fit, minmax(140px, 1fr))"
            : "repeat(auto-fit, minmax(160px, 1fr))",
          gap: "12px",
          marginBottom: "16px",
        }}>

          {/* Average score */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0 }}
                      className="card" style={{ textAlign: "center" }}>
            <p className="section-label">Average score</p>
            <p style={{ fontSize: "clamp(28px, 5vw, 36px)", fontWeight: 300, color: "var(--accent)", lineHeight: 1 }}>
              {flatAvgDisplay}
            </p>
            <p style={{ fontSize: "11px", marginTop: "4px", color: "var(--muted)" }}>
              {s.average_score_label ?? "Flat average"}
            </p>
          </motion.div>

          {/* WRS */}
          {hasWRS && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}
                        className="card" style={{ textAlign: "center" }}>
              <p className="section-label">Retention score</p>
              <p style={{ fontSize: "clamp(28px, 5vw, 36px)", fontWeight: 300, color: wrsColor(s.wrs), lineHeight: 1 }}>
                {wrsDisplay}
              </p>
              <p style={{ fontSize: "11px", marginTop: "4px", color: "var(--muted)" }}>{wrsLabelText}</p>
            </motion.div>
          )}

          {/* Learning curve */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: hasWRS ? 0.16 : 0.1 }}
                      className="card" style={{ textAlign: "center" }}>
            <p className="section-label">Learning curve</p>
            <p style={{ fontSize: "clamp(28px, 5vw, 36px)", fontWeight: 300, color: curveColor, lineHeight: 1 }}>
              {CURVE_ICON[s.learning_curve] || "→"}
            </p>
            <p style={{ fontSize: "11px", marginTop: "4px", color: "var(--muted)", textTransform: "capitalize" }}>
              {s.learning_curve}
            </p>
          </motion.div>

          {/* S1→S3 change */}
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: hasWRS ? 0.24 : 0.2 }}
                      className="card" style={{ textAlign: "center" }}>
            <p className="section-label">S1 → S3 change</p>
            <p style={{
              fontSize: "clamp(24px, 4vw, 32px)", fontWeight: 300, lineHeight: 1,
              color: String(s.improvement_s1_to_s3 || "").startsWith("+") ? "#34d399" : "#f87171",
            }}>
              {s.improvement_s1_to_s3 || "—"}
            </p>
            <p style={{ fontSize: "11px", marginTop: "4px", color: "var(--muted)" }}>improvement</p>
          </motion.div>
        </div>

        {/* ── WRS explanation strip ── */}
        {hasWRS && s.wrs_explanation && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 }}
                      className="card" style={{ marginBottom: "16px" }}>
            <p className="section-label">Why this score</p>
            <p style={{ fontSize: "13px", color: "var(--muted)", lineHeight: 1.65 }}>{s.wrs_explanation}</p>

            {/* Retention decay breakdown */}
            {(decayS1S2 != null || decayS2S3 != null) && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", marginTop: "14px", paddingTop: "14px", borderTop: "1px solid var(--border)" }}>
                {decayS1S2 != null && (
                  <div>
                    <p style={{ fontSize: "11px", color: "var(--muted)", marginBottom: "3px" }}>S1→S2 retention</p>
                    <p style={{
                      fontSize: "15px", fontWeight: 500,
                      color: decayS1S2 >= 85 ? "#34d399" : decayS1S2 >= 70 ? "#fbbf24" : "#f87171",
                    }}>
                      {decayS1S2}%
                    </p>
                  </div>
                )}
                {decayS2S3 != null && (
                  <div>
                    <p style={{ fontSize: "11px", color: "var(--muted)", marginBottom: "3px" }}>S2→S3 retention</p>
                    <p style={{
                      fontSize: "15px", fontWeight: 500,
                      color: decayS2S3 >= 80 ? "#34d399" : decayS2S3 >= 65 ? "#fbbf24" : "#f87171",
                    }}>
                      {decayS2S3}%
                    </p>
                  </div>
                )}
                {/* Bonuses */}
                {bonusEntries.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center" }}>
                    {bonusEntries.map(([key, val]) => (
                      <span key={key} style={{
                        padding: "3px 10px", borderRadius: "999px", fontSize: "11px",
                        background: "rgba(52,211,153,0.1)",
                        border: "1px solid rgba(52,211,153,0.3)",
                        color: "#34d399",
                      }}>
                        +{Math.round(val * 100)}% {key.replace(/_/g, " ")}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}

        {/* ── Score progression ── */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.32 }}
                    className="card" style={{ marginBottom: "16px" }}>
          <p className="section-label">Score progression</p>

          {prog.length === 0 ? (
            <p style={{ fontSize: "13px", color: "var(--muted)" }}>No session data available.</p>
          ) : (
            prog.map((p, i) => (
              <div key={p.session}>
                <ScoreBar
                  label={`Session ${p.session} — ${p.difficulty}`}
                  score={p.displayScore}
                  sublabel={p.normScore != null ? `adjusted: ${p.normScore}%` : undefined}
                  delay={0.36 + i * 0.1}
                />
              </div>
            ))
          )}

          <p style={{
            fontSize: "12px", color: "var(--muted)", marginTop: "12px",
            paddingTop: "12px", borderTop: "1px solid var(--border)",
          }}>
            {s.learning_curve_desc}
          </p>
        </motion.div>

        {/* ── Weak topics ── */}
        {analytics.weak_topics?.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.44 }}
                      className="card" style={{ marginBottom: "16px" }}>
            <p className="section-label">Weak topics</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "10px" }}>
              {analytics.weak_topics.map((t) => (
                <span key={t} style={{
                  padding: "4px 12px", borderRadius: "999px", fontSize: "12px",
                  background: "var(--info-bg, rgba(96,165,250,0.1))",
                  border: "1px solid var(--info-border, rgba(96,165,250,0.3))",
                  color: "var(--info-text, #60a5fa)",
                }}>
                  {t}
                </span>
              ))}
            </div>
            <p style={{ fontSize: "12px", color: "var(--muted)" }}>
              Focus your next study session on these concepts.
            </p>
          </motion.div>
        )}

        {/* ── Suggestions ── */}
        {analytics.suggestions?.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
                      className="card" style={{ marginBottom: "16px" }}>
            <p className="section-label">Suggested next steps</p>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {analytics.suggestions.map((sg, i) => (
                <div key={i} style={{
                  display: "flex", gap: "12px", padding: "12px 14px", borderRadius: "10px",
                  background: "var(--bg3)",
                  borderLeft: "2px solid rgba(99,102,241,0.4)",
                }}>
                  <span style={{ fontSize: "11px", fontFamily: "monospace", color: "var(--accent)", marginTop: "1px", flexShrink: 0 }}>
                    {i + 1}.
                  </span>
                  <p style={{ fontSize: "13px", lineHeight: 1.6, color: "var(--text)", margin: 0 }}>{sg}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* ── Share Card ── */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.58 }}
                    className="card" style={{ marginBottom: "16px" }}>
          <ShareCard analytics={analytics} userName={user?.name} />
        </motion.div>

        {/* ── Actions ── */}
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <button
            onClick={() => navigate(`/listen/${docId}`)}
            className="btn-outline"
            style={{ flex: 1, minWidth: "140px" }}
          >
            Listen Again
          </button>
          <button
            onClick={() => navigate("/upload")}
            className="btn-primary"
            style={{ flex: 1, minWidth: "140px" }}
          >
            Upload New Document
          </button>
        </div>

      </div>
    </PageLayout>
  );
};

export default AnalyticsPage;
