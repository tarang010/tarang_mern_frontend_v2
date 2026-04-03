// Tarang 1.0.0.1 — components/layout/PageLayout.jsx

import { motion } from "framer-motion";
import Navbar from "./Navbar";

const PageLayout = ({ children, className = "" }) => (
  <div className="min-h-screen" style={{ background: "var(--bg)" }}>
    <Navbar />
    <motion.main
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className={`max-w-6xl mx-auto px-6 pt-20 pb-12 ${className}`}
    >
      {children}
    </motion.main>
  </div>
);

export default PageLayout;
