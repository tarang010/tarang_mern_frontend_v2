// Tarang 2.0.0 — components/common/QuizModal.jsx
// Layout: slides up from bottom of screen (bottom sheet style).
// Fixes: question text clipped, option A hidden, scroll cutoff on small screens.

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getQuiz, suggestMode } from "../../api/auth";
import { useAuth } from "../../context/AuthContext";

const MODE_META = {
  deep_focus:      { label: "Deep Focus",      color: "#00d4ff", freq: "14 Hz Beta",       desc: "Best for sustained concentration on complex material." },
  memory:          { label: "Memory",          color: "#a78bfa", freq: "10 Hz Alpha",      desc: "Optimised for encoding and long-term recall." },
  calm:            { label: "Calm",            color: "#34d399", freq: "8 Hz Alpha",       desc: "Relaxed alertness — reduces study anxiety." },
  deep_relaxation: { label: "Deep Relaxation", color: "#fb923c", freq: "6 Hz Theta",       desc: "Creative thinking and associative learning." },
  sleep:           { label: "Sleep",           color: "#818cf8", freq: "4 Hz Theta/Delta", desc: "Pre-sleep review for overnight memory consolidation." },
};

const QuizModal = ({ onClose }) => {
  const { updateUser } = useAuth();

  const [questions,  setQuestions]  = useState([]);
  const [answers,    setAnswers]    = useState({});
  const [step,       setStep]       = useState(0);
  const [result,     setResult]     = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error,      setError]      = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getQuiz();
      const qs  =
        res?.data?.data?.questions ??
        res?.data?.questions ??
        res?.questions ??
        [];
      if (!Array.isArray(qs) || qs.length === 0)
        throw new Error("No questions returned from server.");
      const normalised = qs.map((q) => {
        if (Array.isArray(q.options)) {
          const obj = {};
          q.options.forEach(({ id, text }) => { obj[id] = text; });
          return { ...q, options: obj };
        }
        return q;
      });
      setQuestions(normalised);
      setStep(1);
    } catch (e) {
      setError(e.response?.data?.error || e.message || "Failed to load quiz.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const totalSteps = questions.length;
  const currentQ   = questions[step - 1];
  const isLast     = step === totalSteps;

  const handleSelect = (qId, optionKey) =>
    setAnswers((prev) => ({ ...prev, [qId]: optionKey }));

  const handleNext = () => {
    if (!answers[currentQ?.id]) return;
    if (isLast) handleSubmit();
    else setStep((s) => s + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep((s) => s - 1);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError("");
    try {
      const res  = await suggestMode(answers);
      const data = res?.data?.data ?? res?.data ?? res;
      setResult(data);
      if (data?.recommended_mode) {
        updateUser({ preferredCognitiveMode: data.recommended_mode });
      }
      setStep(totalSteps + 1);
    } catch (e) {
      setError(e.response?.data?.error || e.message || "Submission failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const modeMeta   = result ? (MODE_META[result.recommended_mode] || {}) : {};
  const confidence = result?.confidence_pct ?? null;

  const btnBase = {
    flex: 1, padding: "11px", borderRadius: "8px",
    fontSize: "13px", fontWeight: 500, cursor: "pointer",
    transition: "all 0.15s", border: "none",
  };

  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        position: "fixed", inset: 0, zIndex: 9999,
        background: "rgba(5,9,20,0.75)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
      }}
    >
      <motion.div
        initial={{ y: "100%", opacity: 0 }}
        animate={{ y: 0,      opacity: 1 }}
        exit={{   y: "100%", opacity: 0  }}
        transition={{ type: "spring", stiffness: 320, damping: 32 }}
        style={{
          width: "100%",
          maxWidth: "520px",
          background: "var(--bg2)",
          border: "1px solid var(--border)",
          borderRadius: "20px 20px 0 0",
          boxShadow: "0 -16px 48px rgba(0,0,0,0.5)",
          maxHeight: "88vh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {/* Drag handle */}
        <div style={{
          display: "flex", justifyContent: "center",
          paddingTop: "12px", paddingBottom: "4px", flexShrink: 0,
        }}>
          <div style={{
            width: "36px", height: "4px",
            borderRadius: "99px", background: "var(--border)",
          }} />
        </div>

        {/* Header */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "12px 20px 14px", borderBottom: "1px solid var(--border)",
          flexShrink: 0,
        }}>
          <div>
            <p style={{ fontSize: "13px", fontWeight: 500, color: "var(--text)", marginBottom: "2px" }}>
              Cognitive mode quiz
            </p>
            <p style={{ fontSize: "11px", color: "var(--muted)" }}>
              5 quick questions · finds your ideal learning mode
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              width: "28px", height: "28px", borderRadius: "8px",
              border: "1px solid var(--border)", background: "transparent",
              cursor: "pointer", color: "var(--muted)", fontSize: "13px",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0,
            }}
          >
            ✕
          </button>
        </div>

        {/* Scrollable body */}
        <div style={{
          padding: "20px",
          overflowY: "auto",
          flex: 1,
          WebkitOverflowScrolling: "touch",
        }}>

          {/* Loading */}
          {loading && (
            <div style={{ textAlign: "center", padding: "40px 0" }}>
              <div style={{
                width: "24px", height: "24px",
                border: "2px solid var(--border)", borderTopColor: "var(--accent)",
                borderRadius: "50%", animation: "spin 0.8s linear infinite",
                margin: "0 auto 12px",
              }} />
              <p style={{ fontSize: "13px", color: "var(--muted)" }}>Loading quiz…</p>
            </div>
          )}

          {/* Load-error */}
          {!loading && step === 0 && error && (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <div style={{
                width: "44px", height: "44px", borderRadius: "12px",
                background: "var(--error-bg)", border: "1px solid var(--error-border)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "20px", margin: "0 auto 14px",
              }}>
                ⚠
              </div>
              <p style={{ fontSize: "13px", fontWeight: 500, color: "var(--text)", marginBottom: "6px" }}>
                Couldn't load quiz
              </p>
              <p style={{ fontSize: "12px", color: "var(--muted)", marginBottom: "20px", lineHeight: 1.5 }}>
                {error}
              </p>
              <div style={{ display: "flex", gap: "8px" }}>
                <button onClick={onClose} style={{ ...btnBase, border: "1px solid var(--border)", background: "transparent", color: "var(--muted)" }}>
                  Close
                </button>
                <button onClick={load} style={{ ...btnBase, background: "var(--accent)", color: "#fff" }}>
                  Retry
                </button>
              </div>
            </div>
          )}

          {/* Mid-quiz error */}
          {!loading && step >= 1 && step <= totalSteps && error && (
            <div style={{
              padding: "10px 12px", borderRadius: "8px", marginBottom: "14px",
              background: "var(--error-bg)", border: "1px solid var(--error-border)",
              color: "var(--error-text)", fontSize: "12px",
            }}>
              {error}
            </div>
          )}

          {/* Question screen */}
          <AnimatePresence mode="wait">
            {!loading && step >= 1 && step <= totalSteps && currentQ && (
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0  }}
                exit={{   opacity: 0, x: -24 }}
                transition={{ duration: 0.18 }}
              >
                {/* Progress bar */}
                <div style={{
                  height: "3px", background: "var(--border)",
                  borderRadius: "99px", marginBottom: "20px", overflow: "hidden",
                }}>
                  <div style={{
                    height: "100%",
                    width: `${((step - 1) / totalSteps) * 100}%`,
                    background: "var(--accent)", borderRadius: "99px",
                    transition: "width 0.3s ease",
                  }} />
                </div>

                <p style={{ fontSize: "11px", color: "var(--muted)", marginBottom: "8px" }}>
                  Question {step} of {totalSteps}
                </p>

                {/* Question text */}
                <p style={{
                  fontSize: "15px", fontWeight: 500,
                  color: "var(--text, #f1f5f9)",
                  lineHeight: 1.55, marginBottom: "18px",
                }}>
                  {currentQ.question}
                </p>

                {/* Options */}
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {Object.entries(currentQ.options || {}).map(([key, text]) => {
                    const selected = answers[currentQ.id] === key;
                    return (
                      <button
                        key={key}
                        onClick={() => handleSelect(currentQ.id, key)}
                        style={{
                          display: "flex", alignItems: "center", gap: "12px",
                          padding: "12px 14px", borderRadius: "10px",
                          border: `1px solid ${selected ? "var(--accent)" : "var(--border)"}`,
                          background: selected ? "rgba(99,102,241,0.12)" : "var(--bg3)",
                          cursor: "pointer", textAlign: "left",
                          transition: "all 0.15s", width: "100%",
                        }}
                      >
                        <div style={{
                          width: "26px", height: "26px", borderRadius: "50%", flexShrink: 0,
                          border: `1px solid ${selected ? "var(--accent)" : "var(--border)"}`,
                          background: selected ? "var(--accent)" : "transparent",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: "11px", fontWeight: 600,
                          color: selected ? "#fff" : "var(--muted)",
                          transition: "all 0.15s",
                        }}>
                          {key.toUpperCase()}
                        </div>
                        <span style={{ fontSize: "13px", color: "var(--text, #e2e8f0)", lineHeight: 1.45 }}>
                          {text}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Nav buttons */}
                <div style={{ display: "flex", gap: "8px", marginTop: "20px", paddingBottom: "4px" }}>
                  {step > 1 && (
                    <button
                      onClick={handleBack}
                      style={{ ...btnBase, border: "1px solid var(--border)", background: "transparent", color: "var(--muted)" }}
                    >
                      Back
                    </button>
                  )}
                  <button
                    onClick={handleNext}
                    disabled={!answers[currentQ.id] || submitting}
                    style={{
                      ...btnBase,
                      background: answers[currentQ.id] ? "var(--accent)" : "var(--border)",
                      color: answers[currentQ.id] ? "#fff" : "var(--muted)",
                      cursor: answers[currentQ.id] ? "pointer" : "not-allowed",
                    }}
                  >
                    {submitting ? "Analysing…" : isLast ? "See my result" : "Next"}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Result screen */}
          <AnimatePresence>
            {step === totalSteps + 1 && result && (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1    }}
                transition={{ duration: 0.28 }}
                style={{ textAlign: "center", paddingBottom: "4px" }}
              >
                <div style={{
                  width: "72px", height: "72px", borderRadius: "50%",
                  background: `${modeMeta.color}18`, border: `2px solid ${modeMeta.color}55`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  margin: "8px auto 16px", boxShadow: `0 0 24px ${modeMeta.color}33`,
                }}>
                  <div style={{ width: "28px", height: "28px", borderRadius: "50%", background: modeMeta.color }} />
                </div>

                <p style={{ fontSize: "11px", color: "var(--muted)", marginBottom: "6px", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                  Your cognitive mode
                </p>
                <p style={{ fontSize: "22px", fontWeight: 300, color: modeMeta.color, marginBottom: "4px" }}>
                  {modeMeta.label}
                </p>
                <p style={{ fontSize: "12px", fontFamily: "monospace", color: "var(--muted)", marginBottom: "10px" }}>
                  {modeMeta.freq}
                </p>
                <p style={{ fontSize: "13px", color: "var(--muted)", lineHeight: 1.6, maxWidth: "320px", margin: "0 auto 14px" }}>
                  {modeMeta.desc}
                </p>

                {confidence != null && (
                  <div style={{
                    display: "inline-flex", alignItems: "center", gap: "6px",
                    padding: "4px 12px", borderRadius: "999px", marginBottom: "16px",
                    background: `${modeMeta.color}15`, border: `1px solid ${modeMeta.color}40`,
                    fontSize: "12px", color: modeMeta.color,
                  }}>
                    {confidence}% confidence
                  </div>
                )}

                <p style={{ fontSize: "12px", color: "var(--muted)", marginBottom: "20px", lineHeight: 1.5 }}>
                  Saved to your profile. Pre-selected on your next upload.
                </p>

                {error && (
                  <p style={{ fontSize: "12px", color: "var(--error-text)", marginBottom: "12px" }}>
                    {error}
                  </p>
                )}

                <button
                  onClick={onClose}
                  style={{ ...btnBase, flex: "unset", width: "100%", background: "var(--accent)", color: "#fff" }}
                >
                  Done
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
};

export default QuizModal;
