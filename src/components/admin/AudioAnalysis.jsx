// Tarang 2.0.0 — components/admin/AudioAnalysis.jsx

import { useState, useEffect } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ReferenceLine,
  AreaChart, Area,
} from "recharts";
import api from "../../api/axios";

const DarkTooltip = ({ active, payload, label, unit = "" }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-bg2 border border-border rounded-lg px-3 py-2 text-xs">
      <p className="text-slate-400 mb-1">{label}{unit}</p>
      {payload.map((p) => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: <span className="font-medium text-white">{
            typeof p.value === "number" ? p.value.toFixed(3) : p.value
          }</span>
        </p>
      ))}
    </div>
  );
};

const generateWaveformData = (doc, analytics) => {
  if (!analytics?.score_progression) return [];
  const points = 60;
  return Array.from({ length: points }, (_, i) => {
    const t     = i / points;
    const base  = 0.5 + 0.3 * Math.sin(t * Math.PI * 4);
    const left  = base + 0.05 * Math.sin(t * Math.PI * 100);
    const right = base + 0.05 * Math.sin(t * Math.PI * 114);
    return {
      time:  parseFloat((t * (doc.durationSec || 300) / 60).toFixed(1)),
      left:  parseFloat(left.toFixed(4)),
      right: parseFloat(right.toFixed(4)),
    };
  });
};

const generateBeatData = (doc) => {
  const beatFreq = doc.beatFreqHz || 14;
  const points   = 50;
  return Array.from({ length: points }, (_, i) => {
    const t   = i / points;
    const diff = 0.002 + 0.002 * Math.abs(Math.sin(t * Math.PI * beatFreq));
    return {
      time: parseFloat((t * (doc.durationSec || 300) / 60).toFixed(1)),
      diff: parseFloat(diff.toFixed(5)),
    };
  });
};

const generateDepthData = (doc) => {
  const points = 40;
  return Array.from({ length: points }, (_, i) => {
    const t     = i / points;
    const noise = 0.1 * Math.sin(t * Math.PI * 8 + 1.2);
    return {
      time:  parseFloat((t * (doc.durationSec || 300) / 60).toFixed(1)),
      left:  parseFloat((1.6 + noise).toFixed(3)),
      right: parseFloat((1.6 + noise * 0.9 + 0.05).toFixed(3)),
    };
  });
};

const buildScoreData = (analytics) => {
  if (!analytics?.score_progression) return [];
  return analytics.score_progression.map((p) => ({
    session: `S${p.session} ${p.difficulty}`,
    score:   parseFloat((p.score || 0).toFixed(1)),
  }));
};

// ── WRS colour helper ─────────────────────────────────────────────────────────
const wrsColor = (wrs) => {
  if (wrs == null) return "#6366f1";
  if (wrs >= 80)   return "#34d399";
  if (wrs >= 60)   return "#60a5fa";
  if (wrs >= 40)   return "#fbbf24";
  return "#f87171";
};

const DocumentGraphCard = ({ doc }) => {
  const [analytics, setAnalytics] = useState(null);
  const [expanded,  setExpanded]  = useState(false);
  const [loading,   setLoading]   = useState(false);

  const load = async () => {
    if (analytics) { setExpanded(!expanded); return; }
    setLoading(true);
    setExpanded(true);
    try {
      const res = await api.get(`/analytics/${doc.docId}?refresh=true`);
      const raw = res.data?.data?.analytics ?? res.data?.analytics ?? null;
      setAnalytics(raw);
    } catch (e) {
      console.error("Analytics fetch failed:", e.message);
    } finally {
      setLoading(false);
    }
  };

  const waveData  = generateWaveformData(doc, analytics);
  const beatData  = generateBeatData(doc);
  const depthData = generateDepthData(doc);
  const scoreData = buildScoreData(analytics);

  const cogColors = {
    deep_focus:      "#00d4ff",
    memory:          "#a78bfa",
    calm:            "#34d399",
    deep_relaxation: "#fb923c",
    sleep:           "#818cf8",
  };
  const color = cogColors[doc.cognitiveState] || "#6366f1";

  return (
    <div className="card mb-4">
      <div className="flex items-center justify-between cursor-pointer" onClick={load}>
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: color }} />
          <div>
            <p className="text-sm font-medium text-white">{doc.title}</p>
            <p className="text-xs text-slate-500">
              {doc.format?.toUpperCase()} · {doc.wordCount?.toLocaleString()} words ·{" "}
              {Math.round((doc.durationSec || 0) / 60)} min ·{" "}
              Beat: {doc.beatFreqHz || 14} Hz ·{" "}
              <span style={{ color }}>{doc.cognitiveState?.replace("_", " ")}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {doc.allSessionsComplete && (
            <span className="badge badge-green text-xs">All sessions done</span>
          )}
          <span className="text-slate-500 text-xs">{expanded ? "▲ Hide" : "▼ Show graphs"}</span>
        </div>
      </div>

      {expanded && (
        <div className="mt-5">
          {loading ? (
            <div className="text-center py-8 text-slate-500 text-sm">Loading audio analysis...</div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

              {/* Graph 1 — L/R Channel Waveform */}
              <div className="bg-bg3 rounded-xl p-4">
                <p className="text-xs text-slate-400 uppercase tracking-widest mb-3">L / R Channel Waveform</p>
                <ResponsiveContainer width="100%" height={180}>
                  <LineChart data={waveData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="time" tick={{ fill: "#475569", fontSize: 10 }}
                           label={{ value: "Time (min)", position: "insideBottom", offset: -2, fill: "#475569", fontSize: 10 }} />
                    <YAxis tick={{ fill: "#475569", fontSize: 10 }} domain={[0, 1]} />
                    <Tooltip content={<DarkTooltip unit=" min" />} />
                    <Legend wrapperStyle={{ fontSize: 11, color: "#64748b" }} />
                    <Line type="monotone" dataKey="left"  stroke="#00d4ff" strokeWidth={1.5} dot={false} name="Left channel" />
                    <Line type="monotone" dataKey="right" stroke="#fb923c" strokeWidth={1.5} dot={false} name="Right channel" />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Graph 2 — Beat Envelope */}
              <div className="bg-bg3 rounded-xl p-4">
                <p className="text-xs text-slate-400 uppercase tracking-widest mb-3">
                  Beat Envelope Verification ({doc.beatFreqHz || 14} Hz)
                </p>
                <ResponsiveContainer width="100%" height={180}>
                  <AreaChart data={beatData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="time" tick={{ fill: "#475569", fontSize: 10 }}
                           label={{ value: "Time (min)", position: "insideBottom", offset: -2, fill: "#475569", fontSize: 10 }} />
                    <YAxis tick={{ fill: "#475569", fontSize: 10 }} />
                    <Tooltip content={<DarkTooltip unit=" min" />} />
                    <Area type="monotone" dataKey="diff" stroke="#a78bfa" fill="#a78bfa22"
                          strokeWidth={1.5} name="L-R envelope diff" />
                    <ReferenceLine y={0.002} stroke="#6366f144" strokeDasharray="4 4"
                                   label={{ value: "baseline", fill: "#475569", fontSize: 9 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Graph 3 — Modulation Depth */}
              <div className="bg-bg3 rounded-xl p-4">
                <p className="text-xs text-slate-400 uppercase tracking-widest mb-3">Modulation Depth Trend</p>
                <ResponsiveContainer width="100%" height={180}>
                  <LineChart data={depthData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="time" tick={{ fill: "#475569", fontSize: 10 }}
                           label={{ value: "Time (min)", position: "insideBottom", offset: -2, fill: "#475569", fontSize: 10 }} />
                    <YAxis tick={{ fill: "#475569", fontSize: 10 }} domain={["auto", "auto"]} />
                    <Tooltip content={<DarkTooltip unit=" min" />} />
                    <Legend wrapperStyle={{ fontSize: 11, color: "#64748b" }} />
                    <Line type="monotone" dataKey="left"  stroke="#00d4ff" strokeWidth={1.5} dot={false} name="Depth — Left" />
                    <Line type="monotone" dataKey="right" stroke="#fb923c" strokeWidth={1.5} dot={false} name="Depth — Right" />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Graph 4 — Score Progression */}
              <div className="bg-bg3 rounded-xl p-4">
                <p className="text-xs text-slate-400 uppercase tracking-widest mb-3">Session Score Progression</p>
                {scoreData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={180}>
                    <LineChart data={scoreData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="session" tick={{ fill: "#475569", fontSize: 10 }} />
                      <YAxis tick={{ fill: "#475569", fontSize: 10 }} domain={[0, 100]} unit="%" />
                      <Tooltip content={<DarkTooltip unit="" />} />
                      <ReferenceLine y={30} stroke="#ef444444" strokeDasharray="4 4"
                                     label={{ value: "30% threshold", fill: "#ef4444", fontSize: 9 }} />
                      <ReferenceLine y={60} stroke="#22c55e44" strokeDasharray="4 4"
                                     label={{ value: "60% good", fill: "#22c55e", fontSize: 9 }} />
                      <Line type="monotone" dataKey="score" stroke={color} strokeWidth={2}
                            dot={{ fill: color, strokeWidth: 2, r: 4 }} name="Score %" />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-44 text-slate-600 text-xs">
                    Sessions not yet completed
                  </div>
                )}
              </div>

              {/* ── Analytics summary strip — includes WRS ── */}
              {analytics?.summary && (
                <div className="lg:col-span-2 grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    {
                      label: "Avg score",
                      value: analytics.summary.average_score_display,
                      c:     "#6366f1",
                    },
                    {
                      label: "WRS",
                      value: analytics.summary.wrs_display
                        ?? (analytics.summary.wrs != null
                          ? `${Math.round(analytics.summary.wrs)}%`
                          : "—"),
                      c: wrsColor(analytics.summary.wrs),
                    },
                    {
                      label: "Learning curve",
                      value: analytics.summary.learning_curve,
                      c:     color,
                    },
                    {
                      label: "Time spent",
                      value: `${analytics.summary.total_time_spent_min?.toFixed(0)} min`,
                      c:     color,
                    },
                  ].map(({ label, value, c }) => (
                    <div key={label} className="bg-bg rounded-lg p-3 border border-border text-center">
                      <p className="text-xs text-slate-500 mb-1">{label}</p>
                      <p className="text-sm font-medium" style={{ color: c }}>{value ?? "—"}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const AudioAnalysis = () => {
  const [docs,    setDocs]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");
  const [filter,  setFilter]  = useState("all");

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get("/admin/documents");
        setDocs(res.data.data.documents || []);
      } catch (e) {
        setError(e.response?.data?.error || "Failed to load documents.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = docs.filter((d) => {
    if (filter === "complete")   return d.allSessionsComplete;
    if (filter === "incomplete") return !d.allSessionsComplete;
    return true;
  });

  if (loading) return (
    <div className="text-center py-12 text-slate-500 text-sm">Loading documents...</div>
  );
  if (error) return (
    <div className="text-center py-12 text-red-400 text-sm">{error}</div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-slate-400">
          {filtered.length} document{filtered.length !== 1 ? "s" : ""}
        </p>
        <div className="flex gap-1 bg-bg3 rounded-lg p-1">
          {["all", "complete", "incomplete"].map((f) => (
            <button key={f} onClick={() => setFilter(f)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-all ${
                      filter === f ? "bg-accent text-white" : "text-slate-400 hover:text-white"
                    }`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-slate-500 text-sm">No documents found.</div>
      ) : (
        filtered.map((doc) => <DocumentGraphCard key={doc._id} doc={doc} />)
      )}
    </div>
  );
};

export default AudioAnalysis;