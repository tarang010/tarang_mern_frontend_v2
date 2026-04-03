// Tarang 2.0.0 — pages/AboutPage.jsx

import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import PageLayout from "../components/layout/PageLayout";

const AboutPage = () => {
  const navigate = useNavigate();

  return (
    <PageLayout>
      <div className="max-w-3xl mx-auto">

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 text-center"
        >
          <p className="text-xs text-accent uppercase tracking-widest mb-2">About</p>
          <h1 className="text-3xl font-light mb-3" style={{ color: "var(--text)" }}>Tarang</h1>
          <p className="text-sm leading-relaxed max-w-xl mx-auto" style={{ color: "var(--muted)" }}>
            A neuro-acoustic learning platform that combines audio-based content
            delivery with spaced repetition — designed to make learning more
            effective and effortless.
          </p>
        </motion.div>

        {/* ── How it works diagram ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card mb-6"
        >
          <p className="section-label mb-4">How it works</p>
          <p className="text-xs mb-6" style={{ color: "var(--muted)" }}>
            Tarang converts your study material into an audio learning session
            and pairs it with structured recall tests — reinforcing memory
            through three carefully spaced sessions.
          </p>

          <svg width="100%" viewBox="0 0 640 220" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5"
                      markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                <path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke"
                      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </marker>
            </defs>
            <g>
              <rect x="20" y="80" width="100" height="56" rx="8"
                    fill="#EEEDFE" stroke="#534AB7" strokeWidth="0.5"/>
              <text x="70" y="103" textAnchor="middle" fontSize="12" fontWeight="500" fill="#3C3489">Upload</text>
              <text x="70" y="120" textAnchor="middle" fontSize="11" fill="#534AB7">your document</text>
            </g>
            <line x1="120" y1="108" x2="148" y2="108" stroke="#7F77DD" strokeWidth="1" markerEnd="url(#arr)"/>
            <g>
              <rect x="150" y="80" width="110" height="56" rx="8"
                    fill="#E1F5EE" stroke="#0F6E56" strokeWidth="0.5"/>
              <text x="205" y="103" textAnchor="middle" fontSize="12" fontWeight="500" fill="#085041">Audio session</text>
              <text x="205" y="120" textAnchor="middle" fontSize="11" fill="#0F6E56">generated for you</text>
            </g>
            <line x1="260" y1="108" x2="288" y2="108" stroke="#1D9E75" strokeWidth="1" markerEnd="url(#arr)"/>
            <g>
              <rect x="290" y="80" width="100" height="56" rx="8"
                    fill="#E1F5EE" stroke="#0F6E56" strokeWidth="0.5"/>
              <text x="340" y="103" textAnchor="middle" fontSize="12" fontWeight="500" fill="#085041">Listen</text>
              <text x="340" y="120" textAnchor="middle" fontSize="11" fill="#0F6E56">with headphones</text>
            </g>
            <line x1="390" y1="108" x2="418" y2="108" stroke="#854F0B" strokeWidth="1" markerEnd="url(#arr)"/>
            <g>
              <rect x="420" y="80" width="100" height="56" rx="8"
                    fill="#FAEEDA" stroke="#854F0B" strokeWidth="0.5"/>
              <text x="470" y="100" textAnchor="middle" fontSize="12" fontWeight="500" fill="#633806">3 recall</text>
              <text x="470" y="115" textAnchor="middle" fontSize="12" fontWeight="500" fill="#633806">sessions</text>
              <text x="470" y="130" textAnchor="middle" fontSize="11" fill="#854F0B">spaced over time</text>
            </g>
            <line x1="520" y1="108" x2="548" y2="108" stroke="#534AB7" strokeWidth="1" markerEnd="url(#arr)"/>
            <g>
              <rect x="550" y="80" width="76" height="56" rx="8"
                    fill="#EEEDFE" stroke="#534AB7" strokeWidth="0.5"/>
              <text x="588" y="103" textAnchor="middle" fontSize="12" fontWeight="500" fill="#3C3489">Analytics</text>
              <text x="588" y="120" textAnchor="middle" fontSize="11" fill="#534AB7">and insights</text>
            </g>
            <text x="70"  y="158" textAnchor="middle" fontSize="10" fill="#888780">1</text>
            <text x="205" y="158" textAnchor="middle" fontSize="10" fill="#888780">2</text>
            <text x="340" y="158" textAnchor="middle" fontSize="10" fill="#888780">3</text>
            <text x="470" y="158" textAnchor="middle" fontSize="10" fill="#888780">4</text>
            <text x="588" y="158" textAnchor="middle" fontSize="10" fill="#888780">5</text>
            <rect x="150" y="10" width="320" height="28" rx="6"
                  fill="#F1EFE8" stroke="#B4B2A9" strokeWidth="0.5"/>
            <text x="310" y="29" textAnchor="middle" fontSize="11" fill="#444441">
              Audio is enhanced with binaural frequency encoding
            </text>
            <line x1="310" y1="38" x2="230" y2="80" stroke="#B4B2A9" strokeWidth="0.5" strokeDasharray="3 2"/>
            <line x1="310" y1="38" x2="340" y2="80" stroke="#B4B2A9" strokeWidth="0.5" strokeDasharray="3 2"/>
          </svg>

          <p className="text-xs mt-4 text-center" style={{ color: "var(--muted)" }}>
            Recall sessions are spaced across hours — Easy → Medium → Hard — to
            maximise long-term retention. Analytics now include a Weighted Retention
            Score (WRS) which accounts for session difficulty and timing.
          </p>
        </motion.div>

        {/* ── What is binaural audio ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="card mb-6"
        >
          <p className="section-label mb-3">What is binaural audio?</p>
          <p className="text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
            Binaural beats are an auditory phenomenon where two slightly different
            tones — one in each ear — cause the brain to perceive a third tone
            equal to the difference between them. Research suggests this
            perceived frequency may influence brainwave activity, potentially
            supporting states like focused attention or relaxed learning.
          </p>
          <p className="text-sm leading-relaxed mt-3" style={{ color: "var(--muted)" }}>
            Tarang uses this as an optional enhancement layer on top of your
            study audio. In v2.0.0 you can take a short personality quiz to
            discover which cognitive mode suits your study style — your answer
            is saved to your profile and pre-selected on every upload.
          </p>

          {/* Frequency table */}
          <div className="grid grid-cols-2 gap-2 mt-5">
            {[
              { mode: "Deep Focus",      hz: "14 Hz", band: "Beta",  color: "#00d4ff" },
              { mode: "Memory",          hz: "10 Hz", band: "Alpha", color: "#a78bfa" },
              { mode: "Calm",            hz: "8 Hz",  band: "Alpha", color: "#34d399" },
              { mode: "Deep Relaxation", hz: "6 Hz",  band: "Theta", color: "#fb923c" },
            ].map((m) => (
              <div key={m.mode}
                   className="flex items-center justify-between px-3 py-2 rounded-lg border"
                   style={{ borderColor: "var(--border)", background: "var(--bg3)" }}>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: m.color }} />
                  <span className="text-xs font-medium" style={{ color: "var(--text)" }}>{m.mode}</span>
                </div>
                <span className="text-xs font-mono" style={{ color: m.color }}>
                  {m.hz} {m.band}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* ── Safety guidelines ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card mb-6 border-amber-800/30"
          style={{ background: "rgba(251,146,60,0.04)" }}
        >
          <p className="section-label mb-4" style={{ color: "#fb923c" }}>
            Important safety guidelines
          </p>
          <div className="space-y-3">
            {[
              { icon: "🎧", title: "Headphones are required",
                desc: "Binaural beats only work with stereo headphones. Speakers mix both channels before reaching your ears, cancelling the effect entirely." },
              { icon: "⚠",  title: "Not suitable for everyone",
                desc: "Do not use binaural audio if you have epilepsy, a history of seizures, or are sensitive to rhythmic auditory stimulation. Consult your doctor if unsure." },
              { icon: "🚗", title: "Do not use while driving or operating machinery",
                desc: "Some cognitive modes (Deep Relaxation, Sleep) induce calm or drowsy states. Only listen in a safe, stationary environment." },
              { icon: "🔊", title: "Keep volume at a comfortable level",
                desc: "Listening at high volumes for extended periods can damage hearing. Use a moderate volume — the binaural effect works at any safe listening level." },
              { icon: "⏱", title: "Limit session length",
                desc: "Avoid listening for more than 60–90 minutes in a single sitting. Take breaks between sessions. Overuse may cause headaches or fatigue." },
              { icon: "🧠", title: "No medical claims",
                desc: "Tarang is an educational tool, not a medical device. Binaural beats are a documented psychoacoustic phenomenon — outcomes vary by individual and are not guaranteed." },
            ].map((g) => (
              <div key={g.title}
                   className="flex gap-3 p-3 rounded-lg border"
                   style={{ borderColor: "var(--border)", background: "var(--bg3)" }}>
                <span className="text-base flex-shrink-0 mt-0.5" style={{ fontSize: "16px" }}>{g.icon}</span>
                <div>
                  <p className="text-sm font-medium mb-0.5" style={{ color: "var(--text)" }}>{g.title}</p>
                  <p className="text-xs leading-relaxed" style={{ color: "var(--muted)" }}>{g.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* ── Version footer ── */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center pb-4"
        >
          <p className="text-xs" style={{ color: "var(--muted)" }}>
            Tarang 2.0.0 &nbsp;·&nbsp; Neuro-Acoustic Learning Platform
          </p>
          <button onClick={() => navigate("/dashboard")} className="btn-ghost text-xs mt-2">
            Back to dashboard
          </button>
        </motion.div>

      </div>
    </PageLayout>
  );
};

export default AboutPage;