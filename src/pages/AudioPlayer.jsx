// Tarang 1.0.0.1 — pages/AudioPlayer.jsx

import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import PageLayout from "../components/layout/PageLayout";
import NeonWaveform from "../components/audio/NeonWaveform";
import { getDocuments } from "../api/documents";
import api from "../api/axios";
import { markAudioDone, getSessionStatus } from "../api/sessions";

const COGNITIVE_LABELS = {
  deep_focus:      { label: "Deep Focus",      freq: "14 Hz Beta" },
  memory:          { label: "Memory",          freq: "10 Hz Alpha" },
  calm:            { label: "Calm",            freq: "8 Hz Alpha" },
  deep_relaxation: { label: "Deep Relaxation", freq: "6 Hz Theta" },
  sleep:           { label: "Sleep",           freq: "4 Hz Theta/Delta" },
};

const UNLOCK_THRESHOLD_SEC = 30;
const MCQ_POLL_INTERVAL_MS = 5000;

const AudioPlayer = () => {
  const { docId }  = useParams();
  const navigate   = useNavigate();
  const audioRef   = useRef(null);

  const [doc,           setDoc]           = useState(null);
  const [status,        setStatus]        = useState(null);
  const [isPlaying,     setIsPlaying]     = useState(false);
  const [progress,      setProgress]      = useState(0);
  const [duration,      setDuration]      = useState(0);
  const [loading,       setLoading]       = useState(true);
  const [audioDone,     setAudioDone]     = useState(false);
  const [marking,       setMarking]       = useState(false);
  const [mcqReady,      setMcqReady]      = useState(false);
  const [mcqTriggered,  setMcqTriggered]  = useState(false);
  const [mcqGenerating, setMcqGenerating] = useState(false);
  const mcqPollRef = useRef(null);

  const [captions,    setCaptions]    = useState([]);
  const [activeCap,   setActiveCap]   = useState(null);
  const [capsLoading, setCapsLoading] = useState(false);
  const [capsError,   setCapsError]   = useState(false);
  const captionsRef = useRef([]);
  const nearEndUnlockedRef = useRef(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [allDocsRes, statusRes] = await Promise.all([
          getDocuments(),
          getSessionStatus(docId).catch(() => ({ data: null })),
        ]);
        const found = allDocsRes.data.documents.find(d => d.docId === docId);
        setDoc(found || null);
        if (statusRes.data) { setStatus(statusRes.data); setAudioDone(statusRes.data.current_session >= 1); }
        if (found?.pipelineStatus === "ready" && found?.sessionsGenerated >= 3) { setMcqReady(true); setMcqTriggered(true); }
      } catch (e) { console.error(e); } finally { setLoading(false); }
    };
    load();
    setCapsLoading(true);
    api.get(`/documents/${docId}/captions`)
      .then((r) => { const caps = r.data.data.captions || []; setCaptions(caps); captionsRef.current = caps; })
      .catch(() => setCapsError(true))
      .finally(() => setCapsLoading(false));
  }, [docId]);

  const startMcqPolling = useCallback(() => {
    if (mcqPollRef.current) return;
    mcqPollRef.current = setInterval(async () => {
      try {
        const res = await getDocuments();
        const found = res.data.documents.find(d => d.docId === docId);
        if (found?.pipelineStatus === "ready" && found?.sessionsGenerated >= 3) {
          setMcqReady(true); setMcqGenerating(false);
          clearInterval(mcqPollRef.current); mcqPollRef.current = null;
          const statusRes = await getSessionStatus(docId);
          if (statusRes.data) setStatus(statusRes.data);
        }
      } catch {}
    }, MCQ_POLL_INTERVAL_MS);
  }, [docId]);

  useEffect(() => { return () => { if (mcqPollRef.current) clearInterval(mcqPollRef.current); }; }, []);

  const triggerMCQGeneration = useCallback(async () => {
    if (mcqTriggered || mcqReady) return;
    setMcqTriggered(true); setMcqGenerating(true);
    try {
      await api.post(`/documents/${docId}/trigger-mcq`);
      startMcqPolling();
    } catch (e) { console.error("MCQ trigger failed:", e.message); setMcqGenerating(false); }
  }, [mcqTriggered, mcqReady, docId, startMcqPolling]);

  const handleNearEnd = async () => {
    if (marking || audioDone) return;
    setMarking(true);
    try {
      await markAudioDone(docId); setAudioDone(true);
      const res = await getSessionStatus(docId);
      if (res.data) setStatus(res.data);
    } catch (e) { console.error("markAudioDone failed:", e); } finally { setMarking(false); }
  };

  const handleTimeUpdate = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const ct = audio.currentTime, dur = audio.duration || 0;
    setProgress(dur > 0 ? (ct / dur) * 100 : 0);
    const caps = captionsRef.current;
    if (caps.length > 0) {
      let cur = caps.find(c => ct >= c.start && ct <= c.end);
      if (!cur) { const past = caps.filter(c => ct > c.end); if (past.length > 0) cur = past[past.length - 1]; }
      setActiveCap(cur ? cur.text : null);
    }
    if (dur > 0 && !nearEndUnlockedRef.current && !audioDone && !marking) {
      const remaining = dur - ct;
      if (remaining <= UNLOCK_THRESHOLD_SEC && remaining > 0) { nearEndUnlockedRef.current = true; handleNearEnd(); }
    }
  }, [audioDone, marking]);

  const handleEnded = async () => {
    setIsPlaying(false); setActiveCap(null);
    if (!audioDone) {
      nearEndUnlockedRef.current = true; setMarking(true);
      try { await markAudioDone(docId); setAudioDone(true); const res = await getSessionStatus(docId); if (res.data) setStatus(res.data); }
      catch (e) { console.error(e); } finally { setMarking(false); }
    }
  };

  const togglePlay = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) { audio.pause(); setIsPlaying(false); }
    else { await audio.play(); setIsPlaying(true); triggerMCQGeneration(); }
  };

  const seek = (e) => {
    const audio = audioRef.current;
    if (!audio) return;
    const rect = e.currentTarget.getBoundingClientRect();
    audio.currentTime = ((e.clientX - rect.left) / rect.width) * audio.duration;
  };

  const seekBackward = () => { const a = audioRef.current; if (a) a.currentTime = Math.max(0, a.currentTime - 10); };
  const seekForward  = () => { const a = audioRef.current; if (a) a.currentTime = Math.min(a.duration || 0, a.currentTime + 10); };
  const formatTime   = (s) => `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, "0")}`;
  const goToTest     = (session) => navigate(`/test/${docId}/${session}`);

  const cogInfo  = COGNITIVE_LABELS[doc?.cognitiveState] || { label: "Deep Focus", freq: "14 Hz Beta" };
  const audioUrl = doc?.audioCloudUrl || null;
  const timeLeft = duration > 0 ? duration - (audioRef.current?.currentTime || 0) : null;

  if (loading) return (
    <PageLayout>
      <div className="text-center py-20 text-sm" style={{ color: "var(--muted)" }}>Loading...</div>
    </PageLayout>
  );

  return (
    <PageLayout>
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="badge badge-purple">
              <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
              {cogInfo.label}
            </span>
            <span className="text-xs font-mono" style={{ color: "var(--muted)" }}>{cogInfo.freq}</span>
          </div>
          <h1 className="text-2xl font-light" style={{ color: "var(--text)" }}>{doc?.title || docId}</h1>
          <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
            {doc?.wordCount?.toLocaleString()} words ·{" "}
            {Math.round((doc?.durationSec || 0) / 60)} min · Use headphones for binaural effect
          </p>
        </div>

        {/* No audio warning */}
        {!audioUrl && (
          <div className="card mb-4 alert alert-warn">
            <p className="font-medium mb-1">Audio not available</p>
            <p className="text-xs" style={{ color: "var(--warn-text)", opacity: 0.8 }}>
              This document was uploaded before the cloud storage update. Please re-upload it.
            </p>
            <button onClick={() => navigate("/upload")} className="btn-primary text-xs mt-3">
              Re-upload Document
            </button>
          </div>
        )}

        {/* Player card */}
        <div className="card p-0 overflow-hidden mb-4">
          <div className="px-4 pt-4" style={{ background: "var(--bg3)" }}>
            <NeonWaveform cognitiveState={doc?.cognitiveState || "deep_focus"} isPlaying={isPlaying} height={140} />
          </div>

          {/* Captions */}
          <div className="px-5 pt-3 pb-3 flex items-center justify-center"
               style={{ minHeight: "56px", borderBottom: "1px solid var(--border)" }}>
            {capsLoading ? (
              <p className="text-xs animate-pulse" style={{ color: "var(--accent)" }}>Loading captions…</p>
            ) : capsError ? (
              <p className="text-xs" style={{ color: "var(--muted)" }}>Captions unavailable</p>
            ) : (
              <AnimatePresence mode="wait">
                {activeCap ? (
                  <motion.p key={activeCap} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.2 }}
                            className="text-sm text-center leading-relaxed w-full"
                            style={{ color: "var(--text)", wordBreak: "break-word" }}>
                    {activeCap}
                  </motion.p>
                ) : (
                  <motion.p key="placeholder" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }} className="text-xs" style={{ color: "var(--muted)" }}>
                    {captions.length > 0 ? isPlaying ? "…" : "▶ Play to see captions" : "No captions available"}
                  </motion.p>
                )}
              </AnimatePresence>
            )}
          </div>

          {/* Controls */}
          <div className="px-5 py-4">
            {audioUrl && (
              <audio ref={audioRef} src={audioUrl}
                     onTimeUpdate={handleTimeUpdate}
                     onLoadedMetadata={() => setDuration(audioRef.current?.duration || 0)}
                     onEnded={handleEnded}
                     onPlay={() => setIsPlaying(true)}
                     onPause={() => setIsPlaying(false)} />
            )}
            <div className="h-1.5 rounded-full mb-3 cursor-pointer" style={{ background: "var(--border)" }} onClick={seek}>
              <motion.div className="h-full rounded-full" style={{ background: "var(--accent)", width: `${progress}%` }} />
            </div>
            <div className="flex items-center justify-between text-xs mb-4" style={{ color: "var(--muted)" }}>
              <span>{formatTime(audioRef.current?.currentTime || 0)}</span>
              <span>{formatTime(duration)}</span>
            </div>
            <div className="flex items-center justify-center gap-4">
              <button onClick={seekBackward} disabled={!audioUrl}
                      className="w-10 h-10 rounded-full border transition-all disabled:opacity-30"
                      style={{ borderColor: "var(--border)", color: "var(--muted)" }}>
                <span className="text-xs">−10</span>
              </button>
              <button onClick={togglePlay} disabled={!audioUrl}
                      className="w-14 h-14 rounded-full flex items-center justify-center transition-all disabled:opacity-40"
                      style={{ background: "var(--accent)" }}>
                {isPlaying ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                    <rect x="6" y="4" width="4" height="16" rx="1"/>
                    <rect x="14" y="4" width="4" height="16" rx="1"/>
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
                    <polygon points="5,3 19,12 5,21"/>
                  </svg>
                )}
              </button>
              <button onClick={seekForward} disabled={!audioUrl}
                      className="w-10 h-10 rounded-full border transition-all disabled:opacity-30"
                      style={{ borderColor: "var(--border)", color: "var(--muted)" }}>
                <span className="text-xs">+10</span>
              </button>
            </div>
          </div>
        </div>

        {/* MCQ generating notice */}
        {mcqGenerating && !mcqReady && (
          <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                      className="card mb-4 flex items-center gap-3"
                      style={{ background: "rgba(99,102,241,0.05)", borderColor: "rgba(99,102,241,0.2)" }}>
            <div className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin flex-shrink-0"
                 style={{ borderColor: "var(--accent)", borderTopColor: "transparent" }} />
            <div>
              <p className="text-sm font-medium" style={{ color: "var(--accent)" }}>Preparing your quiz sessions…</p>
              <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>
                3 recall sessions are being generated in the background.
              </p>
            </div>
          </motion.div>
        )}

        {/* Session status */}
        <div className="card">
          <p className="section-label">Learning sessions</p>

          {!mcqTriggered && (
            <p className="text-xs rounded-lg px-3 py-2 mb-4"
               style={{ color: "var(--muted)", background: "var(--bg3)", border: "1px solid var(--border)" }}>
              Press Play to begin. Your quiz sessions will be prepared while you listen.
            </p>
          )}

          {isPlaying && timeLeft !== null && timeLeft <= UNLOCK_THRESHOLD_SEC && timeLeft > 0 && !audioDone && (
            <div className="alert alert-warn mb-4">Almost done! Session 1 will unlock momentarily.</div>
          )}

          {(mcqTriggered && !mcqReady) || (!mcqTriggered) ? (
            <div className="space-y-2">
              {[1, 2, 3].map((n) => (
                <div key={n} className="flex items-center justify-between p-3 rounded-lg border"
                     style={{ background: "var(--bg3)", borderColor: "var(--border)", opacity: mcqTriggered ? 1 : 0.5 }}>
                  <div>
                    <p className="text-sm font-medium" style={{ color: "var(--text)" }}>
                      Session {n} — {["Easy", "Medium", "Hard"][n - 1]}
                    </p>
                    <p className="text-xs" style={{ color: "var(--muted)" }}>
                      {mcqTriggered ? "Preparing…" : "Waiting for playback"}
                    </p>
                  </div>
                  {mcqTriggered ? (
                    <div className="w-4 h-4 border-2 border-t-transparent rounded-full animate-spin"
                         style={{ borderColor: "var(--border)", borderTopColor: "transparent" }} />
                  ) : (
                    <span style={{ color: "var(--muted)", fontSize: "12px" }}>—</span>
                  )}
                </div>
              ))}
            </div>
          ) : null}

          {mcqReady && status && (
            <div className="space-y-2">
              {[1, 2, 3].map((n) => {
                const s   = status.sessions?.[String(n)];
                const can = s?.status === "available" || s?.status === "in_progress";
                return (
                  <div key={n} className="flex items-center justify-between p-3 rounded-lg border"
                       style={{ background: "var(--bg3)", borderColor: "var(--border)" }}>
                    <div>
                      <p className="text-sm font-medium" style={{ color: "var(--text)" }}>
                        Session {n} — {s?.difficulty}
                      </p>
                      <p className="text-xs capitalize" style={{ color: "var(--muted)" }}>{s?.status}</p>
                    </div>
                    {s?.status === "completed" ? (
                      <span className="badge badge-green">Done</span>
                    ) : can ? (
                      <button onClick={() => goToTest(n)} className="btn-primary text-xs py-1.5 px-3">Take Test</button>
                    ) : s?.hours_until_available ? (
                      <span className="text-xs" style={{ color: "var(--muted)" }}>In {s.hours_until_available}h</span>
                    ) : (
                      <span className="text-xs" style={{ color: "var(--muted)" }}>Locked</span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {status?.all_sessions_complete && (
            <button onClick={() => navigate(`/analytics/${docId}`)} className="btn-primary w-full mt-4 text-sm">
              View Analytics
            </button>
          )}
        </div>

        <p className="text-center text-xs mt-4" style={{ color: "var(--muted)", opacity: 0.6 }}>
          ⚠ Use headphones for the binaural effect to work
        </p>
      </div>
    </PageLayout>
  );
};

export default AudioPlayer;
