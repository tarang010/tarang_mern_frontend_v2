// Tarang 1.0.0.1 — api/friends.js
import api from "./axios";

export const searchUsers       = (q) =>
  api.get(`/friends/search?q=${encodeURIComponent(q)}`).then((r) => r.data);

export const sendFriendRequest = (recipientId) =>
  api.post("/friends/request", { recipientId }).then((r) => r.data);

export const respondToRequest  = (friendshipId, action) =>
  api.post("/friends/respond", { friendshipId, action }).then((r) => r.data);

export const getFriends        = () =>
  api.get("/friends").then((r) => r.data);

export const removeFriend      = (friendshipId) =>
  api.delete(`/friends/${friendshipId}`).then((r) => r.data);

export const getLeaderboard    = () =>
  api.get("/friends/leaderboard").then((r) => r.data);
