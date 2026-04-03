// Tarang 1.0.0.1 — pages/AdminPanel.jsx

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import PageLayout from "../components/layout/PageLayout";
import api from "../api/axios";
import AudioAnalysis from "../components/admin/AudioAnalysis";

const AdminPanel = () => {
  const [stats,   setStats]   = useState(null);
  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab,     setTab]     = useState("stats"); // "stats" | "users"

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, usersRes] = await Promise.all([
          api.get("/admin/stats"),
          api.get("/admin/users"),
        ]);
        setStats(statsRes.data.data);
        setUsers(usersRes.data.data.users);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.patch(`/admin/users/${userId}/role`, { role: newRole });
      setUsers((u) =>
        u.map((user) => user._id === userId ? { ...user, role: newRole } : user)
      );
    } catch (e) {
      alert(e.response?.data?.error || "Role update failed.");
    }
  };

  const handleDeactivate = async (userId) => {
    if (!confirm("Deactivate this user?")) return;
    try {
      await api.patch(`/admin/users/${userId}/deactivate`);
      setUsers((u) =>
        u.map((user) => user._id === userId ? { ...user, isActive: false } : user)
      );
    } catch (e) {
      alert(e.response?.data?.error || "Deactivation failed.");
    }
  };

  if (loading) {
    return (
      <PageLayout>
        <div className="text-center py-20 text-slate-500 text-sm">Loading admin panel...</div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="mb-8">
          <p className="text-xs text-accent uppercase tracking-widest mb-1">Admin Panel</p>
          <h1 className="text-2xl font-light" style={{ color: "var(--text)" }}>Platform Overview</h1>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 bg-bg3 rounded-lg p-1 w-fit">
          {["stats", "users", "audio analysis"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-md text-sm font-medium capitalize transition-all ${
                tab === t ? "bg-accent text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Stats tab */}
        {tab === "stats" && stats && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
              {[
                { label: "Total users",       value: stats.totalUsers },
                { label: "Total documents",   value: stats.totalDocuments },
                { label: "Total sessions",    value: stats.totalSessions },
                { label: "Completed sessions",value: stats.completedSessions },
                { label: "Analytics generated",value: stats.analyticsGenerated },
                { label: "Platform avg score",value: stats.platformAverageScore },
              ].map(({ label, value }) => (
                <div key={label} className="card text-center">
                  <p className="text-2xl font-light text-accent mb-1">{value}</p>
                  <p className="text-xs" style={{ color: "var(--muted)" }}>{label}</p>
                </div>
              ))}
            </div>

            <div className="card">
              <p className="section-label">System status</p>
              <div className="space-y-2">
                {[
                  { label: "Python Bridge",    status: "connected",   color: "text-emerald-400" },
                  { label: "MongoDB Atlas",    status: "connected",   color: "text-emerald-400" },
                  { label: "Express Backend",  status: "running",     color: "text-emerald-400" },
                  { label: "JWT Auto-Rotate",  status: "active",      color: "text-blue-400" },
                ].map(({ label, status, color }) => (
                  <div key={label} className="flex justify-between items-center
                                               py-2 border-b border-border last:border-0">
                    <span className="text-sm" style={{ color: "var(--muted)" }}>{label}</span>
                    <span className={`text-xs font-medium ${color}`}>{status}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Audio Analysis tab */}
        {tab === "audio analysis" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <AudioAnalysis />
          </motion.div>
        )}

        {/* Users tab */}
        {tab === "users" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="card p-0 overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left px-5 py-3 text-xs text-slate-500 font-medium">Name</th>
                    <th className="text-left px-5 py-3 text-xs text-slate-500 font-medium">Email</th>
                    <th className="text-left px-5 py-3 text-xs text-slate-500 font-medium">Role</th>
                    <th className="text-left px-5 py-3 text-xs text-slate-500 font-medium">Status</th>
                    <th className="text-left px-5 py-3 text-xs text-slate-500 font-medium">Joined</th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user._id} className="border-b border-border/50 transition-colors" style={{ }} onMouseEnter={e => e.currentTarget.style.background="var(--bg3)"} onMouseLeave={e => e.currentTarget.style.background=""}>
                      <td className="px-5 py-3 font-medium" style={{ color: "var(--text)" }}>{user.name}</td>
                      <td className="px-5 py-3 text-xs" style={{ color: "var(--muted)" }}>{user.email}</td>
                      <td className="px-5 py-3">
                        <select
                          value={user.role}
                          onChange={(e) => handleRoleChange(user._id, e.target.value)}
                          className="border border-border rounded px-2 py-1
                                     text-xs focus:outline-none focus:border-accent"
                          style={{ background: "var(--bg3)", color: "var(--text)" }}
                        >
                          <option value="user">user</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`badge ${user.isActive ? "badge-green" : "badge-red"}`}>
                          {user.isActive ? "active" : "inactive"}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-slate-500 text-xs">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3">
                        {user.isActive && (
                          <button
                            onClick={() => handleDeactivate(user._id)}
                            className="text-xs text-slate-600 hover:text-red-400 transition-colors"
                          >
                            Deactivate
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </div>
    </PageLayout>
  );
};

export default AdminPanel;
