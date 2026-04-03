// Tarang 1.0.0.1 — api/analytics.js
import api from "./axios";

export const getAnalytics = (docId, forceRefresh = false) =>
  api.get(`/analytics/${docId}${forceRefresh ? "?refresh=true" : ""}`).then((r) => r.data);

export const getAnalyticsReport = (docId) =>
  api.get(`/analytics/${docId}/report`).then((r) => r.data);

export const getAllAnalytics = () =>
  api.get("/analytics").then((r) => r.data);
