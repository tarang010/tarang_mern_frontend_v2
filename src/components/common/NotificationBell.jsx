// Tarang 1.0.0.1 — components/common/NotificationBell.jsx
// Shows unread count badge, dropdown with all notifications

import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { getNotifications, markAllRead, markRead } from "../../api/notifications";

const TYPE_ICON = {
  friend_request:   "👤",
  friend_accepted:  "🤝",
  document_shared:  "📄",
  share_processed:  "✅",
};

const NotificationBell = () => {
  const navigate   = useNavigate();
  const [open,         setOpen]         = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unread,       setUnread]       = useState(0);
  const dropRef = useRef(null);

  const load = async () => {
    try {
      const res = await getNotifications();
      setNotifications(res.data.notifications || []);
      setUnread(res.data.unreadCount || 0);
    } catch {}
  };

  useEffect(() => {
    load();
    const interval = setInterval(load, 30000); // poll every 30s
    return () => clearInterval(interval);
  }, []);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleOpen = async () => {
    setOpen((o) => !o);
    if (!open && unread > 0) {
      await markAllRead();
      setUnread(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    }
  };

  const handleClick = async (n) => {
    if (!n.read) {
      await markRead(n._id);
      setNotifications((prev) =>
        prev.map((x) => x._id === n._id ? { ...x, read: true } : x)
      );
    }
    setOpen(false);
    // Navigate based on type
    if (n.type === "document_shared" && n.data?.shareToken) {
      navigate(`/share/${n.data.shareToken}`);
    } else if (n.type === "share_processed" && n.data?.docId) {
      navigate(`/listen/${n.data.docId}`);
    } else if (n.type === "friend_request") {
      navigate("/leaderboard");
    }
  };

  return (
    <div className="relative" ref={dropRef}>
      {/* Bell button */}
      <button
        onClick={handleOpen}
        className="relative w-9 h-9 rounded-lg flex items-center justify-center
                   border border-border hover:border-slate-500 transition-all"
        style={{ background: "var(--bg3)" }}
        title="Notifications"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
             stroke="var(--muted)" strokeWidth="2" strokeLinecap="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
        </svg>
        {unread > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-accent
                       text-white text-xs flex items-center justify-center font-medium"
          >
            {unread > 9 ? "9+" : unread}
          </motion.span>
        )}
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-11 w-80 rounded-xl border shadow-xl z-50 overflow-hidden"
            style={{ background: "var(--bg2)", borderColor: "var(--border)" }}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b"
                 style={{ borderColor: "var(--border)" }}>
              <p className="text-xs font-medium uppercase tracking-widest text-accent">
                Notifications
              </p>
              {notifications.length > 0 && (
                <button
                  onClick={async () => {
                    await markAllRead();
                    setUnread(0);
                    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
                  }}
                  className="text-xs"
                  style={{ color: "var(--muted)" }}
                >
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <p className="text-center py-8 text-sm" style={{ color: "var(--muted)" }}>
                  No notifications
                </p>
              ) : (
                notifications.map((n) => (
                  <button
                    key={n._id}
                    onClick={() => handleClick(n)}
                    className="w-full text-left px-4 py-3 border-b flex gap-3 hover:opacity-80 transition-all"
                    style={{
                      borderColor: "var(--border)",
                      background:  n.read ? "transparent" : "rgba(99,102,241,0.05)",
                    }}
                  >
                    <span className="text-base flex-shrink-0 mt-0.5">
                      {TYPE_ICON[n.type] || "🔔"}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate" style={{ color: "var(--text)" }}>
                        {n.title}
                      </p>
                      <p className="text-xs mt-0.5 line-clamp-2" style={{ color: "var(--muted)" }}>
                        {n.message}
                      </p>
                      <p className="text-xs mt-1" style={{ color: "var(--muted)", opacity: 0.6 }}>
                        {new Date(n.createdAt).toLocaleString()}
                      </p>
                    </div>
                    {!n.read && (
                      <div className="w-2 h-2 rounded-full bg-accent flex-shrink-0 mt-1.5" />
                    )}
                  </button>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationBell;
