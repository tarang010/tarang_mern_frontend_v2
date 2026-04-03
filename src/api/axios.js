// Tarang 1.0.0.1 — api/axios.js
import axios from "axios";

const api = axios.create({
  // In production (Firebase): uses VITE_API_URL env var pointing to Render backend
  // In development (local): uses "/api" which Vite proxies to localhost:5000
  baseURL: import.meta.env.VITE_API_URL
    ? `${import.meta.env.VITE_API_URL}/api`
    : "/api",
  headers: { "Content-Type": "application/json" },
});

// Attach JWT token to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("tarang_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally — clear token and redirect to login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("tarang_token");
      localStorage.removeItem("tarang_user");
      window.location.href = "/auth";
    }
    return Promise.reject(error);
  }
);

export default api;
