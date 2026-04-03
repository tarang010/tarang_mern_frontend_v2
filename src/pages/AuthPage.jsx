// Tarang 1.0.0.1 — pages/AuthPage.jsx

import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { login as apiLogin, register as apiRegister } from "../api/auth";

const AuthPage = () => {
  const { user, login } = useAuth();
  const navigate        = useNavigate();
  const [mode,    setMode]    = useState("login");
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [form,    setForm]    = useState({ name: "", email: "", password: "" });

  if (user) return <Navigate to="/dashboard" replace />;

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const fn      = mode === "login" ? apiLogin : apiRegister;
      const payload = mode === "login"
        ? { email: form.email, password: form.password }
        : { name: form.name, email: form.email, password: form.password };
      const res = await fn(payload);
      login(res.data.token, res.data.user);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4"
         style={{ background: "var(--bg)" }}>
      {/* Background rings */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
        {[200, 350, 500].map((size) => (
          <div key={size} className="absolute rounded-full"
               style={{ width: size, height: size,
                        border: "1px solid rgba(99,102,241,0.06)" }} />
        ))}
      </div>

      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="w-full max-w-md relative z-10">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2.5 mb-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                 style={{ background: "rgba(99,102,241,0.15)", border: "1px solid rgba(99,102,241,0.4)" }}>
              <div className="w-4 h-4 rounded-full" style={{ background: "#6366f1" }} />
            </div>
          </div>
          <h1 className="text-2xl font-light mb-1" style={{ color: "var(--text)" }}>Tarang</h1>
          <p className="text-xs tracking-widest uppercase" style={{ color: "var(--muted)" }}>
            Neuro-Acoustic Learning
          </p>
        </div>

        {/* Card */}
        <div className="card">
          {/* Mode switcher */}
          <div className="flex rounded-lg p-1 mb-6" style={{ background: "var(--bg3)" }}>
            {["login", "register"].map((m) => (
              <button key={m} onClick={() => { setMode(m); setError(""); }}
                      className="flex-1 py-2 rounded-md text-sm font-medium transition-all"
                      style={{
                        background: mode === m ? "var(--accent)"  : "transparent",
                        color:      mode === m ? "#ffffff"         : "var(--muted)",
                      }}>
                {m === "login" ? "Sign In" : "Sign Up"}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <AnimatePresence>
              {mode === "register" && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2 }}>
                  <label className="label">Full name</label>
                  <input name="name" value={form.name} onChange={handleChange}
                         placeholder="Your name" className="input" required />
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label className="label">Email</label>
              <input name="email" type="email" value={form.email} onChange={handleChange}
                     placeholder="you@example.com" className="input" required />
            </div>

            <div>
              <label className="label">Password</label>
              <input name="password" type="password" value={form.password} onChange={handleChange}
                     placeholder="••••••••" className="input" required />
            </div>

            {error && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                          className="alert alert-error">
                {error}
              </motion.div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
              {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
            </button>
          </form>
        </div>

        <p className="text-center text-xs mt-6" style={{ color: "var(--muted)", opacity: 0.6 }}>
          Tarang 1.0.0.1 &nbsp;·&nbsp; Neuro-Acoustic Learning Platform
        </p>
      </motion.div>
    </div>
  );
};

export default AuthPage;
