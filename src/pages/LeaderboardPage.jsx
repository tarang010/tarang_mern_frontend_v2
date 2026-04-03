// Tarang 1.0.0.1 — pages/LeaderboardPage.jsx

import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import PageLayout from "../components/layout/PageLayout";
import { useAuth } from "../context/AuthContext";
import { searchUsers, sendFriendRequest, respondToRequest, getFriends, removeFriend, getLeaderboard } from "../api/friends";
import { getMessages, sendMessage, shareDocumentInChat, getDownloadUrl } from "../api/chat";
import { getDocuments } from "../api/documents";

const MEDAL = { 1: "🥇", 2: "🥈", 3: "🥉" };

const isMine = (msg) => {
  const sid = String(msg.senderId?._id || msg.senderId || "").trim();
  const mid = String(currentUser?._id || "").trim();
  // console.log("isMine check:", { sid, mid, match: sid === mid, senderId: msg.senderId, currentUser });  // ← add this
  if (!sid || !mid) return false;
  return sid === mid;
};


const RankRow = ({ rank, name, value, unit = "", isMe }) => (
  <motion.div
    initial={{ opacity: 0, x: -10 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ delay: rank * 0.05 }}
    className={`flex items-center gap-4 px-4 py-3 rounded-xl border ${isMe ? "border-accent bg-accent/10" : "border-border bg-bg3"}`}
  >
    <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0" style={{ background: "var(--bg2)" }}>
      {MEDAL[rank] || rank}
    </div>
    <p className="flex-1 text-sm font-medium truncate" style={{ color: "var(--text)" }}>
      {name} {isMe && <span className="text-accent text-xs">(you)</span>}
    </p>
    <p className="text-sm font-semibold text-accent flex-shrink-0">{value}{unit}</p>
  </motion.div>
);

const RequestCard = ({ request, onRespond }) => (
  <div className="flex items-center justify-between p-3 rounded-xl border border-amber-800/40 bg-amber-950/20">
    <div>
      <p className="text-sm font-medium" style={{ color: "var(--text)" }}>{request.from.name}</p>
      <p className="text-xs" style={{ color: "var(--muted)" }}>{request.from.email}</p>
    </div>
    <div className="flex gap-2">
      <button onClick={() => onRespond(request.friendshipId, "accept")} className="text-xs px-3 py-1.5 rounded-lg bg-accent text-white hover:bg-accent2 transition-all">Accept</button>
      <button onClick={() => onRespond(request.friendshipId, "reject")} className="text-xs px-3 py-1.5 rounded-lg border border-border hover:border-red-500 hover:text-red-400 transition-all" style={{ color: "var(--muted)" }}>Decline</button>
    </div>
  </div>
);

// ── Chat Window ───────────────────────────────────────────────────────────────
const ChatWindow = ({ friend, onClose }) => {
  const { user: currentUser } = useAuth();
  const navigate  = useNavigate();
  const [messages, setMessages] = useState([]);
  const [text,     setText]     = useState("");
  const [docs,     setDocs]     = useState([]);
  const [showDocs, setShowDocs] = useState(false);
  const [sending,  setSending]  = useState(false);
  const [loading,  setLoading]  = useState(true);
  const bottomRef  = useRef(null);
  const pollRef    = useRef(null);

  const load = useCallback(async () => {
    try {
      const res = await getMessages(friend._id);
      setMessages(res.data.messages || []);
    } catch {}
    setLoading(false);
  }, [friend._id]);

  useEffect(() => {
    load();
    getDocuments().then((r) => setDocs(r.data.documents || [])).catch(() => {});
    pollRef.current = setInterval(load, 5000);
    return () => clearInterval(pollRef.current);
  }, [load]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      const res = await sendMessage(friend._id, text.trim());
      setMessages((prev) => [...prev, res.data.message]);
      setText("");
    } catch {}
    setSending(false);
  };

  const handleShareDoc = async (doc) => {
    setShowDocs(false);
    setSending(true);
    try {
      const res = await shareDocumentInChat(friend._id, doc._id);
      setMessages((prev) => [...prev, res.data.message]);
    } catch (e) {
      alert(e.response?.data?.error || "Failed to share.");
    }
    setSending(false);
  };

  const handleStartLearning = (msg) => {
    navigate("/upload", {
      state: {
        preloaded:        true,
        extractedText:    msg.sharedDocument.extractedText,
        documentTitle:    msg.sharedDocument.title,
        originalFilename: msg.sharedDocument.originalFilename,
        wordCount:        msg.sharedDocument.wordCount,
      },
    });
  };

  const handleDownload = (msg) => {
    const url   = getDownloadUrl(friend._id, msg._id);
    const token = localStorage.getItem("tarang_token");
    fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => {
        if (!r.ok) return r.json().then((d) => { throw new Error(d.error); });
        return r.blob();
      })
      .then((blob) => {
        const a = document.createElement("a");
        a.href     = URL.createObjectURL(blob);
        a.download = msg.sharedDocument.originalFilename || "document";
        a.click();
      })
      .catch((e) => alert(e.message));
  };

  // ── Determine if message was sent by current user ─────────────────────────
  const isMine = (msg) => {
    // Use currentUser from useAuth — always up to date, never stale
    // senderId after populate is { _id: string, name: string }
    // currentUser._id is a plain string from the auth token
    const sid = String(msg.senderId?._id || msg.senderId || "").trim();
    const mid = String(currentUser?._id || "").trim();
    if (!sid || !mid) return false;
    return sid === mid;
  };

  // ── Sender display name ───────────────────────────────────────────────────
  const senderName = (msg) => {
    if (isMine(msg)) return currentUser?.name ? `You` : "You";
    return msg.senderId?.name || friend.name || "Friend";
  };

  // ── Format timestamp ──────────────────────────────────────────────────────
  const formatTime = (ts) => {
    if (!ts) return "";
    const d = new Date(ts);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed right-6 bottom-6 w-96 rounded-2xl border shadow-2xl z-50 flex flex-col"
      style={{ background: "var(--bg2)", borderColor: "var(--border)", height: "520px" }}
    >
      {/* ── Header ── */}
      <div className="flex items-center justify-between px-4 py-3 border-b flex-shrink-0"
           style={{ borderColor: "var(--border)" }}>
        <div className="flex items-center gap-2.5">
          {/* Avatar circle */}
          <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-semibold text-accent">
              {friend.name?.[0]?.toUpperCase() || "?"}
            </span>
          </div>
          <div>
            <p className="text-sm font-medium" style={{ color: "var(--text)" }}>{friend.name}</p>
            <p className="text-xs" style={{ color: "var(--muted)" }}>documents expire after 24h</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="w-7 h-7 flex items-center justify-center rounded-lg hover:bg-bg3 transition-all text-sm"
          style={{ color: "var(--muted)" }}
        >
          ✕
        </button>
      </div>

      {/* ── Messages ── */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1 min-h-0">
        {loading ? (
          <p className="text-center text-xs py-8" style={{ color: "var(--muted)" }}>Loading...</p>
        ) : messages.length === 0 ? (
          <p className="text-center text-xs py-8" style={{ color: "var(--muted)" }}>
            No messages yet. Say hi or share a document!
          </p>
        ) : (
          messages.map((msg, idx) => {
            const mine       = isMine(msg);
            const name       = senderName(msg);
            const time       = formatTime(msg.createdAt);
            // Show name label if previous message was from different sender
            const prevMsg    = idx > 0 ? messages[idx - 1] : null;
            const prevMine   = prevMsg ? isMine(prevMsg) : null;
            const showLabel  = prevMine === null || prevMine !== mine;

            return (
              <div key={msg._id} className={`flex flex-col ${mine ? "items-end" : "items-start"} ${showLabel ? "mt-3" : "mt-0.5"}`}>

                {/* Sender name label — only when sender changes */}
                {showLabel && (
                  <p className={`text-[10px] font-medium mb-0.5 px-1 ${mine ? "text-accent" : "text-slate-400"}`}>
                    {name}
                  </p>
                )}

                {msg.type === "text" ? (
                  /* ── Text bubble ── */
                  <div className="group flex items-end gap-1.5" style={{ flexDirection: mine ? "row-reverse" : "row" }}>
                    <div
                      className="max-w-[240px] px-3 py-2 text-sm leading-relaxed break-words"
                      style={{
                        background:   mine ? "var(--accent)"  : "var(--bg3)",
                        color:        mine ? "#ffffff"         : "var(--text)",
                        borderRadius: mine
                          ? "1rem 1rem 0.25rem 1rem"
                          : "1rem 1rem 1rem 0.25rem",
                        border: mine ? "none" : "1px solid var(--border)",
                      }}
                    >
                      {msg.text}
                    </div>
                    {/* Timestamp on hover */}
                    <span className="text-[10px] opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                          style={{ color: "var(--muted)" }}>
                      {time}
                    </span>
                  </div>
                ) : (
                  /* ── Document share card ── */
                  <div
                    className="w-72 rounded-xl p-3"
                    style={{
                      background:  mine ? "var(--accent)/10" : "var(--bg3)",
                      border:      mine ? "1px solid var(--accent)" : "1px solid var(--border)",
                      borderColor: mine ? "rgba(99,102,241,0.4)" : "var(--border)",
                    }}
                  >
                    <div className="flex items-start gap-2 mb-2">
                      <div className="w-8 h-8 rounded-lg bg-slate-700 flex items-center justify-center flex-shrink-0 text-sm">
                        📄
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold truncate" style={{ color: "var(--text)" }}>
                          {msg.sharedDocument?.title}
                        </p>
                        <p className="text-[10px] mt-0.5" style={{ color: "var(--muted)" }}>
                          {msg.sharedDocument?.wordCount?.toLocaleString()} words · {msg.sharedDocument?.format?.toUpperCase()}
                        </p>
                        {msg.sharedDocument?.fileExpired ? (
                          <p className="text-[10px] text-red-400 mt-1">⚠ File expired (24h limit)</p>
                        ) : (
                          <p className="text-[10px] text-amber-400 mt-1">
                            ⏳ Expires {new Date(msg.sharedDocument?.fileExpiresAt).toLocaleString()}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Sent by me label */}
                    {mine && (
                      <p className="text-[10px] text-accent/70 mb-2">You shared this document</p>
                    )}

                    {/* Action buttons — only for receiver */}
                    {!mine && (
                      <div className="flex gap-2 mt-2">
                        {!msg.sharedDocument?.fileExpired && (
                          <button
                            onClick={() => handleDownload(msg)}
                            className="flex-1 text-xs py-1.5 rounded-lg border border-border hover:border-accent transition-all text-center"
                            style={{ color: "var(--muted)" }}
                          >
                            ⬇ Download
                          </button>
                        )}
                        <button
                          onClick={() => handleStartLearning(msg)}
                          className="flex-1 text-xs py-1.5 rounded-lg bg-accent text-white hover:bg-accent2 transition-all text-center"
                        >
                          ▶ Start Learning
                        </button>
                      </div>
                    )}

                    {/* Timestamp */}
                    <p className="text-[10px] mt-2 text-right" style={{ color: "var(--muted)" }}>
                      {time}
                    </p>
                  </div>
                )}
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* ── Document picker ── */}
      <AnimatePresence>
        {showDocs && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t overflow-y-auto max-h-44 flex-shrink-0"
            style={{ borderColor: "var(--border)" }}
          >
            <p className="text-[10px] px-4 pt-2 pb-1 uppercase tracking-widest font-medium"
               style={{ color: "var(--muted)" }}>
              Share a document
            </p>
            {docs.filter((d) => d.pipelineStatus === "ready").length === 0 ? (
              <p className="text-xs text-center py-3" style={{ color: "var(--muted)" }}>No documents available</p>
            ) : docs.filter((d) => d.pipelineStatus === "ready").map((doc) => (
              <button
                key={doc._id}
                onClick={() => handleShareDoc(doc)}
                className="w-full text-left px-4 py-2 hover:bg-bg3 transition-all flex items-center gap-2"
              >
                <span className="text-base">📄</span>
                <div>
                  <p className="text-xs font-medium" style={{ color: "var(--text)" }}>{doc.title}</p>
                  <p className="text-[10px]" style={{ color: "var(--muted)" }}>
                    {doc.wordCount?.toLocaleString()} words · {doc.format?.toUpperCase()}
                  </p>
                </div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Input bar ── */}
      <div className="flex items-center gap-2 px-3 py-3 border-t flex-shrink-0"
           style={{ borderColor: "var(--border)" }}>
        <button
          onClick={() => setShowDocs((s) => !s)}
          title="Share a document"
          className="w-9 h-9 rounded-lg flex items-center justify-center border transition-all flex-shrink-0 text-base"
          style={{
            borderColor: showDocs ? "var(--accent)" : "var(--border)",
            color:       showDocs ? "var(--accent)" : "var(--muted)",
          }}
        >
          📎
        </button>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
          placeholder="Type a message..."
          className="flex-1 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-accent border transition-colors"
          style={{
            background:  "var(--bg3)",
            borderColor: "var(--border)",
            color:       "var(--text)",
          }}
        />
        <button
          onClick={handleSend}
          disabled={!text.trim() || sending}
          className="w-9 h-9 rounded-xl bg-accent flex items-center justify-center flex-shrink-0 hover:bg-accent2 transition-all disabled:opacity-40"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="white">
            <path d="M22 2L11 13M22 2L15 22L11 13L2 9L22 2Z"/>
          </svg>
        </button>
      </div>
    </motion.div>
  );
};

// ── Leaderboard Page ──────────────────────────────────────────────────────────
const LeaderboardPage = () => {
  const { user } = useAuth();
  const [tab,          setTab]          = useState("leaderboard");
  const [rankMode,     setRankMode]     = useState("avg");
  const [leaderboard,  setLeaderboard]  = useState(null);
  const [friends,      setFriends]      = useState([]);
  const [requests,     setRequests]     = useState([]);
  const [searchQuery,  setSearchQuery]  = useState("");
  const [searchResults,setSearchResults]= useState([]);
  const [searchLoading,setSearchLoading]= useState(false);
  const [loading,      setLoading]      = useState(true);
  const [activeChat,   setActiveChat]   = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [fr, lb] = await Promise.all([getFriends(), getLeaderboard()]);
      setFriends(fr.data.friends   || []);
      setRequests(fr.data.requests || []);
      setLeaderboard(lb.data);
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  useEffect(() => {
    if (searchQuery.trim().length < 2) { setSearchResults([]); return; }
    const t = setTimeout(async () => {
      setSearchLoading(true);
      try { const r = await searchUsers(searchQuery); setSearchResults(r.data.users || []); }
      catch { setSearchResults([]); }
      setSearchLoading(false);
    }, 400);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const handleSendRequest = async (recipientId) => {
    try {
      await sendFriendRequest(recipientId);
      setSearchResults((p) => p.map((u) => u._id === recipientId ? { ...u, friendshipStatus: "pending", isRequester: true } : u));
    } catch (e) { alert(e.response?.data?.error || "Failed."); }
  };

  const handleRespond = async (friendshipId, action) => {
    try {
      await respondToRequest(friendshipId, action);
      setRequests((p) => p.filter((r) => r.friendshipId !== friendshipId));
      if (action === "accept") loadData();
    } catch (e) { alert(e.response?.data?.error || "Failed."); }
  };

  const handleRemove = async (friendshipId) => {
    if (!confirm("Remove this friend?")) return;
    try {
      await removeFriend(friendshipId);
      setFriends((p) => p.filter((f) => f.friendshipId !== friendshipId));
    } catch {}
  };

  return (
    <PageLayout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <p className="text-xs text-accent uppercase tracking-widest mb-1">Social</p>
          <h1 className="text-2xl font-light" style={{ color: "var(--text)" }}>Leaderboard & Friends</h1>
          <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>Compare performance · Chat · Share documents</p>
        </div>

        <div className="flex gap-1 bg-bg3 rounded-lg p-1 mb-6 w-fit">
          {[
            { key: "leaderboard", label: "Leaderboard" },
            { key: "friends",     label: `Friends${friends.length ? ` (${friends.length})` : ""}` },
            { key: "find",        label: "Find Friends" },
          ].map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${tab === t.key ? "bg-accent text-white" : "text-slate-400 hover:text-white"}`}>
              {t.label}
            </button>
          ))}
        </div>

        {requests.length > 0 && (
          <div className="mb-4 space-y-2">
            <p className="text-xs text-amber-400 uppercase tracking-widest mb-2">
              {requests.length} pending request{requests.length > 1 ? "s" : ""}
            </p>
            {requests.map((r) => <RequestCard key={r.friendshipId} request={r} onRespond={handleRespond} />)}
          </div>
        )}

        {tab === "leaderboard" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex gap-1 bg-bg3 rounded-lg p-1 mb-5 w-fit">
              {[
                { key: "avg",      label: "Avg Score" },
                { key: "improved", label: "Most Improved" },
                { key: "perDoc",   label: "Per Document" },
              ].map((m) => (
                <button key={m.key} onClick={() => setRankMode(m.key)}
                        className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${rankMode === m.key ? "bg-bg2 text-accent border border-accent/30" : "text-slate-400 hover:text-white"}`}>
                  {m.label}
                </button>
              ))}
            </div>
            {loading ? (
              <div className="text-center py-12 text-sm" style={{ color: "var(--muted)" }}>Loading...</div>
            ) : rankMode === "avg" ? (
              <div className="space-y-2">
                {!leaderboard?.avgScoreRanking?.length ? (
                  <div className="card text-center py-8"><p className="text-sm" style={{ color: "var(--muted)" }}>Complete all 3 sessions on a document to appear here.</p></div>
                ) : leaderboard.avgScoreRanking.map((e) => (
                  <RankRow key={e.user._id} rank={e.rank} name={e.user.name} value={e.avgScore} unit="%" isMe={e.isMe} />
                ))}
              </div>
            ) : rankMode === "improved" ? (
              <div className="space-y-2">
                {!leaderboard?.mostImproved?.length ? (
                  <div className="card text-center py-8"><p className="text-sm" style={{ color: "var(--muted)" }}>No improvement data yet.</p></div>
                ) : leaderboard.mostImproved.map((e) => (
                  <RankRow key={e.user._id} rank={e.rank} name={e.user.name} value={e.improvement >= 0 ? `+${e.improvement}` : e.improvement} unit="%" isMe={e.isMe} />
                ))}
              </div>
            ) : (
              <div className="space-y-5">
                {!leaderboard?.perDocRanking?.length ? (
                  <div className="card text-center py-8"><p className="text-sm" style={{ color: "var(--muted)" }}>You and a friend need to complete the same document first.</p></div>
                ) : leaderboard.perDocRanking.map((doc) => (
                  <div key={doc.docId} className="card">
                    <p className="text-xs text-accent uppercase tracking-widest mb-3">{doc.title}</p>
                    <div className="space-y-2">
                      {doc.entries.map((e) => (
                        <RankRow key={e.user._id} rank={e.rank} name={e.user.name} value={e.score} unit="%" isMe={e.isMe} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {tab === "friends" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {friends.length === 0 ? (
              <div className="card text-center py-10">
                <p className="text-sm mb-3" style={{ color: "var(--muted)" }}>No friends yet.</p>
                <button onClick={() => setTab("find")} className="btn-primary text-sm">Find Friends</button>
              </div>
            ) : (
              <div className="space-y-2">
                {friends.map((f) => (
                  <div key={f.friendshipId} className="card flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
                        <span className="text-sm font-semibold text-accent">
                          {f.user.name?.[0]?.toUpperCase() || "?"}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium" style={{ color: "var(--text)" }}>{f.user.name}</p>
                        <p className="text-xs" style={{ color: "var(--muted)" }}>
                          {f.user.email} · friends since {new Date(f.since).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setActiveChat(f.user)}
                        className="text-xs px-3 py-1.5 rounded-lg bg-accent text-white hover:bg-accent2 transition-all"
                      >
                        💬 Chat
                      </button>
                      <button
                        onClick={() => handleRemove(f.friendshipId)}
                        className="text-xs px-3 py-1.5 rounded-lg border border-border hover:border-red-500 hover:text-red-400 transition-all"
                        style={{ color: "var(--muted)" }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {tab === "find" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="relative mb-5">
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name or email..."
                className="input pr-10"
              />
              {searchLoading && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <div className="w-4 h-4 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                </div>
              )}
            </div>
            <AnimatePresence>
              {searchResults.length > 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-2">
                  {searchResults.map((u) => (
                    <div key={u._id} className="card flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium" style={{ color: "var(--text)" }}>{u.name}</p>
                        <p className="text-xs" style={{ color: "var(--muted)" }}>{u.email}</p>
                      </div>
                      {u.friendshipStatus === "accepted"                          ? <span className="badge badge-green text-xs">Friends</span>
                        : u.friendshipStatus === "pending" && u.isRequester       ? <span className="badge badge-amber text-xs">Requested</span>
                        : u.friendshipStatus === "pending"                         ? <span className="badge badge-blue text-xs">Wants to connect</span>
                        : <button onClick={() => handleSendRequest(u._id)} className="btn-primary text-xs py-1.5 px-3">Add Friend</button>}
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
            {searchQuery.trim().length >= 2 && !searchLoading && searchResults.length === 0 && (
              <p className="text-center text-sm py-8" style={{ color: "var(--muted)" }}>No users found for "{searchQuery}"</p>
            )}
            {searchQuery.trim().length < 2 && (
              <p className="text-center text-sm py-8" style={{ color: "var(--muted)" }}>Type at least 2 characters to search</p>
            )}
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {activeChat && (
          <ChatWindow
            friend={activeChat}
            onClose={() => setActiveChat(null)}
          />
        )}
      </AnimatePresence>
    </PageLayout>
  );
};

export default LeaderboardPage;
