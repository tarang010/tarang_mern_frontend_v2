// Tarang 2.0.0 — api/auth.js
import api from "./axios";

export const register = (data) =>
  api.post("/auth/register", data).then((r) => r.data);

export const login = (data) =>
  api.post("/auth/login", data).then((r) => r.data);

export const getMe = () =>
  api.get("/auth/me").then((r) => r.data);

export const updatePassword = (data) =>
  api.put("/auth/password", data).then((r) => r.data);

export const updatePreferences = (data) =>
  api.put("/auth/preferences", data).then((r) => r.data);

// ── Cognitive mode quiz (new in v2.0.0) ──────────────────────────────────────
export const getQuiz = () =>
  api.get("/auth/quiz").then((r) => r.data);

export const suggestMode = (answers) =>
  api.post("/auth/suggest-mode", { answers }).then((r) => r.data);

export const updateCognitiveMode = (mode) =>
  api.put("/auth/cognitive-mode", { mode }).then((r) => r.data);