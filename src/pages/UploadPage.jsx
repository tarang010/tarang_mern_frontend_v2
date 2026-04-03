// Tarang 2.0.0 — pages/UploadPage.jsx

import { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import PageLayout from "../components/layout/PageLayout";
import BrainFactLoader from "../components/common/BrainFactLoader";
import { useAuth } from "../context/AuthContext";
import { useGhost } from "../context/GhostContext";
import { uploadDocument, pollDocumentStatus } from "../api/documents";

const COGNITIVE_MODES = [
  { key: "deep_focus",      label: "Deep Focus",      freq: "14 Hz", band: "Beta",        desc: "Sustained concentration" },
  { key: "memory",          label: "Memory",          freq: "10 Hz", band: "Alpha",       desc: "Memory consolidation" },
  { key: "calm",            label: "Calm",            freq: "8 Hz",  band: "Alpha",       desc: "Relaxed alertness" },
  { key: "deep_relaxation", label: "Deep Relaxation", freq: "6 Hz",  band: "Theta",       desc: "Creative thought" },
  { key: "sleep",           label: "Sleep",           freq: "4 Hz",  band: "Theta/Delta", desc: "Pre-sleep state" },
];

const TTS_ENGINES = [
  { key: "edge",    label: "Edge TTS",  desc: "Fast, high quality" },
  { key: "pyttsx3", label: "pyttsx3",   desc: "Offline fallback" },
];

const EDGE_VOICE_FALLBACK = [
  { id: "en-US-GuyNeural",     name: "Guy (US)"     },
  { id: "en-US-JennyNeural",   name: "Jenny (US)"   },
  { id: "en-US-AriaNeural",    name: "Aria (US)"    },
  { id: "en-US-DavisNeural",   name: "Davis (US)"   },
  { id: "en-GB-RyanNeural",    name: "Ryan (UK)"    },
  { id: "en-GB-SoniaNeural",   name: "Sonia (UK)"   },
  { id: "en-IN-PrabhatNeural", name: "Prabhat (IN)" },
  { id: "en-IN-NeerjaNeural",  name: "Neerja (IN)"  },
];

const PYTTSX3_VOICE_FALLBACK = [
  { id: "HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Speech\\Voices\\Tokens\\TTS_MS_EN-US_DAVID_11.0", name: "Microsoft David (US)" },
  { id: "HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Speech\\Voices\\Tokens\\TTS_MS_EN-US_ZIRA_11.0",  name: "Microsoft Zira (US)"  },
];

const PROCESSING_STAGES = [
  { pct: 10, msg: "Uploading document..."            },
  { pct: 25, msg: "Extracting text from document..."  },
  { pct: 45, msg: "Generating speech audio..."        },
  { pct: 65, msg: "Applying binaural modulation..."   },
  { pct: 80, msg: "Uploading audio to cloud..."       },
  { pct: 95, msg: "Finalising your session..."        },
];

const UploadPage = () => {
  const navigate  = useNavigate();
  const location  = useLocation();
  const fileRef   = useRef(null);
  const preloaded = location.state?.preloaded || false;

  const { user }                                         = useAuth();
  const { triggerPageContext, triggerUploadSuccess }     = useGhost();
  const ghostFired = useRef(false);

  const [file,           setFile]           = useState(null);
  const [title,          setTitle]          = useState("");
  const [ttsEngine,      setTtsEngine]      = useState("edge");
  const [voiceId,        setVoiceId]        = useState("en-US-GuyNeural");
  const [voices,         setVoices]         = useState(EDGE_VOICE_FALLBACK);
  const [voicesLoading,  setVoicesLoading]  = useState(false);
  const [uploading,      setUploading]      = useState(false);
  const [uploadDone,     setUploadDone]     = useState(false);
  const [stageIndex,     setStageIndex]     = useState(0);
  const [error,          setError]          = useState("");
  const [dragOver,       setDragOver]       = useState(false);

  // ── Cognitive mode — default to user's profile preference if set ──────────
  const [cognitiveState, setCognitiveState] = useState(
    () => user?.preferredCognitiveMode || "deep_focus"
  );

  // Sync if user loads after component mount (e.g. page refresh)
  useEffect(() => {
    if (user?.preferredCognitiveMode && cognitiveState === "deep_focus") {
      setCognitiveState(user.preferredCognitiveMode);
    }
  }, [user?.preferredCognitiveMode]);

  // ── Ghost onboarding hint ─────────────────────────────────────────────────
  useEffect(() => {
    if (ghostFired.current) return;
    ghostFired.current = true;
    setTimeout(() => triggerPageContext("upload"), 1000);
  }, [triggerPageContext]);

  useEffect(() => {
    if (!uploading) return;
    const timer = setInterval(() => {
      setStageIndex((prev) => Math.min(prev + 1, PROCESSING_STAGES.length - 1));
    }, uploadDone ? 4000 : 1500);
    return () => clearInterval(timer);
  }, [uploading, uploadDone]);

  useEffect(() => {
    if (preloaded && location.state?.documentTitle) setTitle(location.state.documentTitle);
  }, [preloaded]);

  useEffect(() => {
    if (ttsEngine === "edge") {
      setVoices(EDGE_VOICE_FALLBACK);
      setVoiceId("en-US-GuyNeural");
      return;
    }
    const loadVoices = async () => {
      setVoicesLoading(true);
      try {
        const res  = await fetch("/api/voices");
        const json = await res.json();
        const list = json?.data?.voices || json?.voices || [];
        if (list.length > 0) { setVoices(list); setVoiceId(list[0].id); }
        else { setVoices(PYTTSX3_VOICE_FALLBACK); setVoiceId(PYTTSX3_VOICE_FALLBACK[0].id); }
      } catch {
        setVoices(PYTTSX3_VOICE_FALLBACK);
        setVoiceId(PYTTSX3_VOICE_FALLBACK[0].id);
      } finally { setVoicesLoading(false); }
    };
    loadVoices();
  }, [ttsEngine]);

  const handleFile = (f) => {
    if (!f) return;
    const ext = f.name.split(".").pop().toLowerCase();
    if (!["pdf", "docx", "txt", "md"].includes(ext)) {
      setError("Unsupported file type. Please upload PDF, DOCX, TXT, or MD.");
      return;
    }
    setFile(f);
    setTitle(f.name.replace(/\.[^.]+$/, ""));
    setError("");
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file && !preloaded) { setError("Please select a file."); return; }
    setUploading(true); setUploadDone(false); setStageIndex(0); setError("");
    try {
      const formData = new FormData();
      if (preloaded && location.state?.extractedText) {
        const blob    = new Blob([location.state.extractedText], { type: "text/plain" });
        const txtFile = new File([blob], `${title || "shared_doc"}.txt`, { type: "text/plain" });
        formData.append("file", txtFile);
      } else {
        if (!file) { setError("Please select a file."); setUploading(false); return; }
        formData.append("file", file);
      }
      formData.append("documentTitle",  title || file?.name.replace(/\.[^.]+$/, "") || "Document");
      formData.append("cognitiveState", cognitiveState);
      formData.append("ttsEngine",      ttsEngine);
      if (voiceId) formData.append("voiceId", voiceId);

      const res   = await uploadDocument(formData);
      const docId = res.data.document.docId;
      setUploadDone(true);

      triggerUploadSuccess();

      await pollDocumentStatus(docId, "audio_ready");
      navigate(`/listen/${docId}`);
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Upload failed. Make sure the Python bridge is running.");
      setUploading(false); setUploadDone(false); setStageIndex(0);
    }
  };

  if (uploading) {
    const stage = PROCESSING_STAGES[stageIndex] || PROCESSING_STAGES[PROCESSING_STAGES.length - 1];
    return <BrainFactLoader message={stage.msg} />;
  }

  return (
    <PageLayout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-light mb-1" style={{ color: "var(--text)" }}>Upload Document</h1>
          <p className="text-sm" style={{ color: "var(--muted)" }}>
            Convert your document into a cognitively optimised learning audio session.
          </p>
        </div>

        {preloaded && (
          <div className="card mb-4 flex items-start gap-3"
               style={{ borderColor: "var(--success-border)", background: "var(--success-bg)" }}>
            <span style={{ fontSize: "20px" }}>📄</span>
            <div>
              <p className="text-sm font-medium" style={{ color: "var(--success-text)" }}>Document from chat</p>
              <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>
                {location.state?.documentTitle} · {location.state?.wordCount?.toLocaleString()} words
              </p>
              <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
                Choose a cognitive mode and click Generate — no file upload needed.
              </p>
            </div>
          </div>
        )}

        {/* Profile mode notice — shown when a preferred mode is set */}
        {user?.preferredCognitiveMode && (
          <div
            className="card mb-4 flex items-center gap-3"
            style={{ borderColor: "var(--info-border)", background: "var(--info-bg)" }}
          >
            <span style={{ fontSize: "16px" }}>🧠</span>
            <p className="text-xs" style={{ color: "var(--info-text)" }}>
              Pre-selected your profile mode:{" "}
              <span className="font-medium capitalize">
                {cognitiveState.replace(/_/g, " ")}
              </span>
              . You can change it below.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Drop zone */}
          {!preloaded && (
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileRef.current?.click()}
              className="border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-all"
              style={{
                borderColor: dragOver ? "var(--accent)" : file ? "var(--success-border)" : "var(--border)",
                background:  dragOver ? "rgba(99,102,241,0.05)" : file ? "var(--success-bg)" : "transparent",
              }}
            >
              <input ref={fileRef} type="file" accept=".pdf,.docx,.txt,.md"
                     className="hidden" onChange={(e) => handleFile(e.target.files[0])} />
              {file ? (
                <div>
                  <p className="font-medium text-sm mb-1" style={{ color: "var(--success-text)" }}>{file.name}</p>
                  <p className="text-xs" style={{ color: "var(--muted)" }}>{(file.size / 1024).toFixed(0)} KB · Click to change</p>
                </div>
              ) : (
                <div>
                  <p className="text-sm mb-1" style={{ color: "var(--muted)" }}>Drop your document here or click to browse</p>
                  <p className="text-xs" style={{ color: "var(--muted)", opacity: 0.7 }}>PDF, DOCX, TXT, MD — up to 50MB</p>
                </div>
              )}
            </div>
          )}

          {/* Document title */}
          <div>
            <label className="label">Document title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)}
                   placeholder="e.g. Introduction to SQL" className="input" />
          </div>

          {/* Cognitive mode */}
          <div>
            <label className="label">Cognitive mode</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {COGNITIVE_MODES.map((mode) => (
                <button key={mode.key} type="button" onClick={() => setCognitiveState(mode.key)}
                        className="text-left p-3 rounded-lg border transition-all"
                        style={{
                          borderColor: cognitiveState === mode.key ? "var(--accent)" : "var(--border)",
                          background:  cognitiveState === mode.key ? "rgba(99,102,241,0.08)" : "var(--bg3)",
                        }}>
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-sm font-medium" style={{ color: "var(--text)" }}>{mode.label}</span>
                    <div className="flex items-center gap-1.5">
                      {/* Profile badge — marks the mode from their quiz result */}
                      {user?.preferredCognitiveMode === mode.key && (
                        <span
                          className="text-xs px-1.5 py-0.5 rounded-full"
                          style={{
                            color:      "var(--success-text)",
                            background: "var(--success-bg)",
                            border:     "1px solid var(--success-border)",
                            fontSize:   "10px",
                          }}
                        >
                          your mode
                        </span>
                      )}
                      <span className="text-xs font-mono" style={{ color: "var(--accent)" }}>{mode.freq} {mode.band}</span>
                    </div>
                  </div>
                  <p className="text-xs" style={{ color: "var(--muted)" }}>{mode.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Speech engine */}
          <div>
            <label className="label">Speech engine</label>
            <div className="flex gap-2">
              {TTS_ENGINES.map((eng) => (
                <button key={eng.key} type="button" onClick={() => setTtsEngine(eng.key)}
                        className="flex-1 p-3 rounded-lg border text-left transition-all"
                        style={{
                          borderColor: ttsEngine === eng.key ? "var(--accent)" : "var(--border)",
                          background:  ttsEngine === eng.key ? "rgba(99,102,241,0.08)" : "var(--bg3)",
                        }}>
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium" style={{ color: "var(--text)" }}>{eng.label}</p>
                    {eng.key === "edge" && (
                      <span className="text-xs px-1.5 py-0.5 rounded-full"
                            style={{ color: "var(--success-text)", background: "var(--success-bg)", border: "1px solid var(--success-border)" }}>
                        recommended
                      </span>
                    )}
                  </div>
                  <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>{eng.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Voice selector */}
          <div>
            <label className="label">
              Voice {voicesLoading && <span style={{ color: "var(--muted)", textTransform: "none", letterSpacing: 0 }}>loading...</span>}
            </label>
            <select value={voiceId} onChange={(e) => setVoiceId(e.target.value)}
                    className="input" disabled={voicesLoading}>
              {voices.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
            </select>
            <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
              {ttsEngine === "edge"
                ? "Edge TTS voices — high quality, streamed from Microsoft."
                : "pyttsx3 uses system voices. Works offline but requires espeak on Linux."}
            </p>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                          className="alert alert-error">
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex gap-3">
            <button type="button" onClick={() => navigate("/dashboard")} className="btn-outline flex-1">Cancel</button>
            <button type="submit" disabled={!file && !preloaded} className="btn-primary flex-1">
              Generate Audio Session
            </button>
          </div>
        </form>
      </div>
    </PageLayout>
  );
};

export default UploadPage;