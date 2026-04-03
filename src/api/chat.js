// Tarang 1.0.0.1 — api/chat.js
import api from "./axios";

export const getConversations     = () =>
  api.get("/chat/conversations").then((r) => r.data);

export const getUnreadCount       = () =>
  api.get("/chat/unread").then((r) => r.data);

export const getMessages          = (friendId) =>
  api.get(`/chat/${friendId}/messages`).then((r) => r.data);

export const sendMessage          = (friendId, text) =>
  api.post(`/chat/${friendId}/send`, { text }).then((r) => r.data);

export const shareDocumentInChat  = (friendId, documentId) =>
  api.post(`/chat/${friendId}/share-document`, { documentId }).then((r) => r.data);

export const getDownloadUrl       = (friendId, messageId) =>
  `/api/chat/${friendId}/download/${messageId}`;
