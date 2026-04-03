// Tarang 1.0.0.1 — App.jsx  [GHOST UPDATE]
// Changes vs original:
//   • Wrapped routes in <GhostProvider>
//   • <GhostMascot /> mounted globally (auto-hides on /listen/ and /test/ routes)

import { Routes, Route, Navigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import ProtectedRoute    from "./components/common/ProtectedRoute";
import ThemeTransition   from "./components/common/ThemeTransition";
import GhostMascot       from "./components/ghost/GhostMascot";        // ← NEW
import { GhostProvider } from "./context/GhostContext";                 // ← NEW
import LandingPage       from "./pages/LandingPage";
import AuthPage          from "./pages/AuthPage";
import AboutPage         from "./pages/AboutPage";
import Dashboard         from "./pages/Dashboard";
import UploadPage        from "./pages/UploadPage";
import AudioPlayer       from "./pages/AudioPlayer";
import MCQTest           from "./pages/MCQTest";
import AnalyticsPage     from "./pages/AnalyticsPage";
import AdminPanel        from "./pages/AdminPanel";
import LeaderboardPage   from "./pages/LeaderboardPage";

const App = () => (
  <>
    <ThemeTransition />
    {/* GhostProvider wraps everything so any page/component can call useGhost() */}
    <GhostProvider>
      {/* Global ghost widget — renders fixed bottom-right, self-hides on /listen/ + /test/ */}
      <GhostMascot />

      <AnimatePresence mode="wait">
        <Routes>
          {/* Public routes */}
          <Route path="/"      element={<LandingPage />} />
          <Route path="/auth"  element={<AuthPage />} />
          <Route path="/about" element={<AboutPage />} />

          {/* Protected routes */}
          <Route path="/dashboard"            element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/upload"               element={<ProtectedRoute><UploadPage /></ProtectedRoute>} />
          <Route path="/listen/:docId"        element={<ProtectedRoute><AudioPlayer /></ProtectedRoute>} />
          <Route path="/test/:docId/:session" element={<ProtectedRoute><MCQTest /></ProtectedRoute>} />
          <Route path="/analytics/:docId"     element={<ProtectedRoute><AnalyticsPage /></ProtectedRoute>} />
          <Route path="/leaderboard"          element={<ProtectedRoute><LeaderboardPage /></ProtectedRoute>} />
          <Route path="/admin"                element={<ProtectedRoute adminOnly><AdminPanel /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </GhostProvider>
  </>
);

export default App;
