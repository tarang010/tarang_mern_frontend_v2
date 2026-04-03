// Tarang 1.0.0.1 — api/sessions.js
import api from "./axios";

export const markAudioDone = (docId) =>
  api.post("/sessions/audio-done", { docId }).then((r) => r.data);

export const getSessionStatus = (docId) =>
  api.get(`/sessions/${docId}/status`).then((r) => r.data);

export const getQuestions = (docId, session) =>
  api.post(`/sessions/${docId}/${session}/questions`, {}).then((r) => r.data);

export const overrideWindow = (docId) =>
  api.post(`/sessions/${docId}/override`).then((r) => r.data);

export const submitTest = (docId, session, userAnswers) =>
  api.post(`/sessions/${docId}/${session}/submit`, { userAnswers })
    .then((r) => r.data);

export const getResults = (docId) =>
  api.get(`/sessions/${docId}/results`).then((r) => r.data);
