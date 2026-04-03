// Tarang 1.0.0.1 — pages/MCQTest.jsx  [GHOST UPDATE]
// Changes vs original:
//   • Calls triggerSessionComplete(sessionNum) once the result is shown
//   NOTE: Ghost is already silenced on /test/ routes by GhostContext.
//         triggerSessionComplete fires AFTER submit, which navigates away
//         or shows result — the ghost will appear on the result screen
//         since it's still on /test/ path. Ghost will not appear during
//         the actual test questions (the route check in GhostContext silences it).

import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import PageLayout from "../components/layout/PageLayout";
import BrainFactLoader from "../components/common/BrainFactLoader";
import { useGhost } from "../context/GhostContext";                    // ← NEW
import { getQuestions, overrideWindow, submitTest } from "../api/sessions";

const DIFFICULTY_COLORS = {
  Easy:   "badge-green",
  Medium: "badge-amber",
  Hard:   "badge-red",
};

const MCQTest = () => {
  const { docId, session } = useParams();
  const navigate           = useNavigate();
  const sessionNum         = parseInt(session);
  const { triggerSessionComplete } = useGhost();                       // ← NEW
  const ghostFiredRef      = useRef(false);                            // ← NEW

  const [questions,  setQuestions]  = useState([]);
  const [answers,    setAnswers]    = useState({});
  const [current,    setCurrent]    = useState(0);
  const [difficulty, setDifficulty] = useState("");
  const [instruction,setInstruction]= useState("");
  const [loading,    setLoading]    = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error,      setError]      = useState(null);
  const [result,     setResult]     = useState(null);

  // ── Ghost: fire celebration once result is shown ───────────────────────────
  useEffect(() => {
    if (result && !ghostFiredRef.current) {
      ghostFiredRef.current = true;
      setTimeout(() => triggerSessionComplete(sessionNum), 800);
    }
  }, [result, sessionNum, triggerSessionComplete]);
  // ──────────────────────────────────────────────────────────────────────────

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getQuestions(docId, sessionNum);
        setQuestions(res.data.questions);
        setDifficulty(res.data.difficulty);
        setInstruction(res.data.instruction);
      } catch (err) {
        const data = err.response?.data || {};
        setError({ message: data.error || "Could not load questions.", can_override: data.can_override || false, reason: data.reason, hours: data.hours_remaining });
      } finally { setLoading(false); }
    };
    load();
  }, [docId, sessionNum]);

  const handleSelect = (qId, option, isMultiple) => {
    setAnswers((prev) => {
      const cur = prev[qId] || [];
      if (isMultiple) return { ...prev, [qId]: cur.includes(option) ? cur.filter(o => o !== option) : [...cur, option] };
      return { ...prev, [qId]: [option] };
    });
  };

  const handleOverride = async () => {
    try {
      await overrideWindow(docId);
      setLoading(true); setError(null);
      const res = await getQuestions(docId, sessionNum);
      setQuestions(res.data.questions); setDifficulty(res.data.difficulty); setInstruction(res.data.instruction);
      setLoading(false);
    } catch { setError({ message: "Override failed. Please try again.", can_override: false }); }
  };

  const handleSubmit = async () => {
    const unanswered = questions.filter((q) => !answers[q.question_id]?.length);
    if (unanswered.length > 0 && !confirm(`${unanswered.length} question(s) unanswered. Submit anyway?`)) return;
    setSubmitting(true);
    try {
      const res = await submitTest(docId, sessionNum, answers);
      setResult(res?.data ?? res);
    } catch (err) {
      alert(err.response?.data?.error || err.message || "Submission failed. Please try again.");
    } finally { setSubmitting(false); }
  };

  if (loading)    return <BrainFactLoader message={`Loading Session ${sessionNum}...`} />;
  if (submitting) return <BrainFactLoader message="Submitting your answers..." />;

  if (error) return (
    <PageLayout>
      <div className="max-w-xl mx-auto mt-12">
        <div className="card text-center py-10">
          <p className="font-medium mb-3" style={{ color: "var(--text)" }}>{error.message}</p>
          {error.hours && (
            <p className="text-sm mb-5" style={{ color: "var(--muted)" }}>Available in {error.hours.toFixed(1)} hours</p>
          )}
          {error.can_override && (
            <button onClick={handleOverride} className="btn-primary mb-3 w-full">
              I have listened carefully and I am ready to take the test
            </button>
          )}
          <button onClick={() => navigate(`/listen/${docId}`)} className="btn-ghost w-full text-sm">
            Back to Audio Player
          </button>
        </div>
      </div>
    </PageLayout>
  );

  if (result) return (
    <PageLayout>
      <div className="max-w-xl mx-auto mt-8">
        <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
                    className="card text-center py-10">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6"
               style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.3)" }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none"
                 stroke="#6366f1" strokeWidth="2" strokeLinecap="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </div>

          <h2 className="text-xl font-light mb-2" style={{ color: "var(--text)" }}>
            Session {sessionNum} Submitted
          </h2>

          {result.scores_visible ? (
            <>
              <p className="text-3xl font-light mb-1" style={{ color: "var(--accent)" }}>{result.score_display}</p>
              <p className="text-sm mb-6" style={{ color: "var(--muted)" }}>
                {result.correct_count} / {result.total_questions} correct
              </p>
              {result.all_scores && (
                <div className="space-y-2 mb-6 text-left">
                  {Object.entries(result.all_scores).map(([key, val]) => (
                    <div key={key} className="flex justify-between items-center px-4 py-2 rounded-lg"
                         style={{ background: "var(--bg3)" }}>
                      <span className="text-sm" style={{ color: "var(--muted)" }}>
                        {key.replace("_", " ")} — {val.difficulty}
                      </span>
                      <span className="text-sm font-medium" style={{ color: "var(--text)" }}>{val.score_display}</span>
                    </div>
                  ))}
                  <div className="flex justify-between items-center px-4 py-2 rounded-lg"
                       style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)" }}>
                    <span className="text-sm" style={{ color: "var(--accent)" }}>Average</span>
                    <span className="text-sm font-medium" style={{ color: "var(--text)" }}>{result.average_score_display}</span>
                  </div>
                </div>
              )}
              {result.relistening_recommended && (
                <div className="alert alert-warn text-left mb-4">{result.message}</div>
              )}
              <button onClick={() => navigate(`/analytics/${docId}`)} className="btn-primary w-full">
                View Full Analytics
              </button>
            </>
          ) : (
            <>
              <p className="text-sm mb-2" style={{ color: "var(--muted)" }}>{result.score_display}</p>
              {result.next_session_info && (
                <p className="text-xs mb-6" style={{ color: "var(--muted)" }}>
                  Session {result.next_session_info.session} ({result.next_session_info.difficulty})
                  unlocks in {result.next_session_info.available_after_hours}h
                </p>
              )}
              {result.relistening_recommended && (
                <div className="alert alert-warn text-left mb-4">
                  A score below 30% was detected. Consider re-listening before the next session.
                </div>
              )}
              <button onClick={() => navigate(`/listen/${docId}`)} className="btn-primary w-full">
                Back to Audio Player
              </button>
            </>
          )}
        </motion.div>
      </div>
    </PageLayout>
  );

  const q          = questions[current];
  const isMultiple = q?.answer_type === "multiple_correct";
  const selected   = answers[q?.question_id] || [];

  return (
    <PageLayout>
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className={`badge ${DIFFICULTY_COLORS[difficulty] || "badge-blue"}`}>
                Session {sessionNum} — {difficulty}
              </span>
            </div>
            <p className="text-xs" style={{ color: "var(--muted)" }}>{instruction}</p>
          </div>
          <span className="text-sm" style={{ color: "var(--muted)" }}>
            {current + 1} / {questions.length}
          </span>
        </div>

        <div className="h-1 rounded-full mb-8" style={{ background: "var(--border)" }}>
          <motion.div className="h-full rounded-full" style={{ background: "var(--accent)" }}
                      animate={{ width: `${((current + 1) / questions.length) * 100}%` }}
                      transition={{ duration: 0.3 }} />
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={current} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
            <div className="card mb-4">
              <p className="section-label mb-2">{q?.instruction}</p>
              <p className="font-medium leading-relaxed" style={{ color: "var(--text)" }}>{q?.question}</p>
            </div>

            <div className="space-y-2 mb-6">
              {q && Object.entries(q.options).map(([label, text]) => {
                const isSel = selected.includes(label);
                return (
                  <button key={label} onClick={() => handleSelect(q.question_id, label, isMultiple)}
                          className="w-full text-left p-4 rounded-xl border transition-all flex gap-3"
                          style={{
                            borderColor: isSel ? "var(--accent)" : "var(--border)",
                            background:  isSel ? "rgba(99,102,241,0.08)" : "var(--bg3)",
                            color: "var(--text)",
                          }}>
                    <span className="w-7 h-7 rounded-full border flex-shrink-0 flex items-center justify-center text-xs font-medium transition-all"
                          style={{
                            background:  isSel ? "var(--accent)" : "transparent",
                            borderColor: isSel ? "var(--accent)" : "var(--border)",
                            color:       isSel ? "#ffffff" : "var(--muted)",
                          }}>
                      {label}
                    </span>
                    <span className="text-sm leading-relaxed">{text}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="flex gap-3">
          <button onClick={() => setCurrent((c) => Math.max(0, c - 1))}
                  disabled={current === 0} className="btn-outline flex-1">Previous</button>
          {current < questions.length - 1 ? (
            <button onClick={() => setCurrent((c) => c + 1)} className="btn-primary flex-1">Next</button>
          ) : (
            <button onClick={handleSubmit} className="btn-primary flex-1">Submit Test</button>
          )}
        </div>

        <div className="flex justify-center gap-1.5 mt-6 flex-wrap">
          {questions.map((q, i) => (
            <button key={i} onClick={() => setCurrent(i)}
                    className="w-2 h-2 rounded-full transition-all"
                    style={{
                      background: i === current ? "var(--accent)"
                                : answers[q.question_id]?.length ? "#34d399"
                                : "var(--border)",
                      transform: i === current ? "scale(1.4)" : "scale(1)",
                    }} />
          ))}
        </div>
      </div>
    </PageLayout>
  );
};

export default MCQTest;
