// Tarang 1.0.0.1 — api/documents.js
import api from "./axios";

// Upload document — backend now responds 202 immediately
// Audio processing happens in background on the server
export const uploadDocument = (formData, onProgress) =>
  api.post("/documents/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: (e) => {
      if (onProgress) onProgress(Math.round((e.loaded * 100) / e.total));
    },
    timeout: 60000, // 60s for file upload only — pipeline is now background
  }).then((r) => r.data);

// Poll document status until pipelineStatus matches expected value
// Usage: await pollDocumentStatus(docId, "audio_ready")
export const pollDocumentStatus = (docId, targetStatus = "audio_ready", maxWaitMs = 600000) =>
  new Promise((resolve, reject) => {
    const interval  = 3000; // poll every 3 seconds
    const startTime = Date.now();

    const poll = async () => {
      try {
        const res = await api.get(`/documents/by-doc-id/${docId}`);
        const doc = res.data?.data?.document;

        if (!doc) {
          reject(new Error("Document not found"));
          return;
        }

        // Error state — pipeline failed on backend
        if (doc.pipelineStatus === "error") {
          reject(new Error(doc.pipelineError || "Pipeline processing failed"));
          return;
        }

        // Target reached
        if (doc.pipelineStatus === targetStatus || doc.pipelineStatus === "ready") {
          resolve(doc);
          return;
        }

        // Timeout
        if (Date.now() - startTime > maxWaitMs) {
          reject(new Error("Processing timed out. Please try again."));
          return;
        }

        // Keep polling
        setTimeout(poll, interval);
      } catch (err) {
        reject(err);
      }
    };

    poll();
  });

export const getDocuments = () =>
  api.get("/documents").then((r) => r.data);

export const getDocument = (id) =>
  api.get(`/documents/${id}`).then((r) => r.data);

export const getDocumentByDocId = (docId) =>
  api.get(`/documents/by-doc-id/${docId}`).then((r) => r.data);

export const deleteDocument = (id) =>
  api.delete(`/documents/${id}`).then((r) => r.data);

export const triggerMCQ = (docId) =>
  api.post(`/documents/${docId}/trigger-mcq`).then((r) => r.data);

export const getCaptions = (docId) =>
  api.get(`/documents/${docId}/captions`).then((r) => r.data);
