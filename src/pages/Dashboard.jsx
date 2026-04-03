// Tarang 1.0.0.1 — pages/Dashboard.jsx  [GHOST UPDATE]
// Changes vs original:
//   • Calls triggerPageContext("dashboard") once on load
//   • Calls checkMilestone(docs.length) when docs load
//   • No other changes to UI

import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import PageLayout from "../components/layout/PageLayout";
import { useAuth } from "../context/AuthContext";
import { useGhost } from "../context/GhostContext";          // ← NEW
import { getDocuments, deleteDocument } from "../api/documents";

const STATE_LABELS = {
  deep_focus:      "Deep Focus",
  memory:          "Memory",
  calm:            "Calm",
  deep_relaxation: "Deep Relax",
  sleep:           "Sleep",
};

const StatusBadge = ({ status }) => {
  const map = {
    ready:       "badge-green",
    audio_ready: "badge-green",
    processing:  "badge-amber",
    error:       "badge-red",
  };
  return (
    <span className={`badge ${map[status] || "badge-blue"}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {status === "audio_ready" ? "ready" : status}
    </span>
  );
};

const STAT_COLORS = ["#6366f1", "#06b6d4", "#f59e0b"];

const Dashboard = () => {
  const { user }                                              = useAuth();
  const { triggerPageContext, checkMilestone }               = useGhost(); // ← NEW
  const navigate                                             = useNavigate();
  const [docs,    setDocs]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");
  const ghostFired            = useRef(false);               // ← NEW: fire once

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getDocuments();
        const documents = res.data.documents;
        setDocs(documents);

        // ── Ghost: trigger context message + milestone check ─────────────────
        if (!ghostFired.current) {
          ghostFired.current = true;
          // Small delay so page has rendered first
          setTimeout(() => {
            triggerPageContext("dashboard", { docCount: documents.length });
            checkMilestone(documents.length);
          }, 1200);
        }
        // ────────────────────────────────────────────────────────────────────
      } catch (e) {
        setError("Failed to load documents.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [triggerPageContext, checkMilestone]);

  const handleDelete = async (id) => {
    if (!confirm("Delete this document and all its sessions?")) return;
    try {
      await deleteDocument(id);
      setDocs((d) => d.filter((doc) => doc._id !== id));
    } catch {
      alert("Delete failed. Please try again.");
    }
  };

  const stats = [
    { label: "Total documents",   value: docs.length },
    { label: "Sessions complete", value: docs.filter((d) => d.allSessionsComplete).length },
    { label: "In progress",       value: docs.filter((d) => !d.allSessionsComplete && (d.pipelineStatus === "ready" || d.pipelineStatus === "audio_ready")).length },
  ];

  return (
    <PageLayout>
      {/* Header */}
      <div className="flex items-start justify-between mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-light mb-1" style={{ color: "var(--text)" }}>
            Welcome back, {user?.name?.split(" ")[0]}
          </h1>
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            Your neuro-acoustic learning sessions
          </p>
        </div>
        <button onClick={() => navigate("/upload")} className="btn-primary text-sm flex-shrink-0">
          + Upload Document
        </button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {stats.map(({ label, value }, i) => (
          <div key={label} className="card text-center" style={{ borderTop: `3px solid ${STAT_COLORS[i]}` }}>
            <p className="text-2xl font-light mb-1" style={{ color: STAT_COLORS[i] }}>{value}</p>
            <p className="text-xs" style={{ color: "var(--muted)" }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Document list */}
      {loading ? (
        <div className="text-center py-16 text-sm" style={{ color: "var(--muted)" }}>Loading...</div>
      ) : error ? (
        <div className="alert alert-error">{error}</div>
      ) : docs.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card text-center py-16">
          <p className="mb-4" style={{ color: "var(--muted)" }}>No documents yet.</p>
          <button onClick={() => navigate("/upload")} className="btn-primary text-sm">
            Upload your first document
          </button>
        </motion.div>
      ) : (
        <div className="space-y-3">
          {docs.map((doc, i) => (
            <motion.div
              key={doc._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card flex items-center justify-between gap-4"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1 flex-wrap">
                  <h3 className="font-medium text-sm truncate" style={{ color: "var(--text)" }}>
                    {doc.title}
                  </h3>
                  <StatusBadge status={doc.pipelineStatus} />
                  {doc.allSessionsComplete && <span className="badge badge-green">All done</span>}
                </div>
                <div className="flex items-center gap-3 flex-wrap text-xs" style={{ color: "var(--muted)" }}>
                  <span>{doc.format?.toUpperCase()}</span>
                  <span>{doc.wordCount?.toLocaleString()} words</span>
                  <span>{Math.round((doc.durationSec || 0) / 60)} min audio</span>
                  <span>{STATE_LABELS[doc.cognitiveState] || doc.cognitiveState}</span>
                </div>
                {doc.pipelineStatus === "error" && doc.pipelineError && (
                  <p className="text-xs mt-1.5 px-2 py-1 rounded"
                     style={{ color: "var(--error-text)", background: "var(--error-bg)", border: "1px solid var(--error-border)", display: "inline-block" }}>
                    {doc.pipelineError}
                  </p>
                )}
                {doc.pipelineStatus === "processing" && (
                  <p className="text-xs mt-1.5" style={{ color: "var(--muted)" }}>
                    Processing… this can take a few minutes for large documents.
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                {(doc.pipelineStatus === "ready" || doc.pipelineStatus === "audio_ready") && (
                  <>
                    <button onClick={() => navigate(`/listen/${doc.docId}`)} className="btn-outline text-xs py-1.5 px-3">
                      Listen
                    </button>
                    {doc.allSessionsComplete && (
                      <button onClick={() => navigate(`/analytics/${doc.docId}`)} className="btn-outline text-xs py-1.5 px-3">
                        Analytics
                      </button>
                    )}
                  </>
                )}
                <button
                  onClick={() => handleDelete(doc._id)}
                  className="text-xs px-2 py-1.5 rounded-lg transition-colors"
                  style={{ color: "var(--muted)" }}
                  onMouseEnter={(e) => e.currentTarget.style.color = "var(--error-text)"}
                  onMouseLeave={(e) => e.currentTarget.style.color = "var(--muted)"}
                >
                  Delete
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </PageLayout>
  );
};

export default Dashboard;
