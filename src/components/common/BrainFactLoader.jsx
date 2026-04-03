// Tarang 1.0.0.1 — components/common/BrainFactLoader.jsx
// Full-screen loading state that shows rotating brain/frequency facts

import { motion, AnimatePresence } from "framer-motion";
import useBrainFacts from "../../hooks/useBrainFacts";

const BrainFactLoader = ({ message = "Processing..." }) => {
  const fact = useBrainFacts(4000);

  return (
    <div className="fixed inset-0 bg-bg flex flex-col items-center justify-center z-50 px-6">
      {/* Animated rings */}
      <div className="relative w-24 h-24 mb-10">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="absolute inset-0 rounded-full border border-accent"
            animate={{ scale: [1, 1.8 + i * 0.4], opacity: [0.6, 0] }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: i * 0.5,
              ease: "easeOut",
            }}
          />
        ))}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-10 h-10 rounded-full bg-accent/20 border border-accent flex items-center justify-center">
            <motion.div
              className="w-4 h-4 rounded-full bg-accent"
              animate={{ scale: [1, 0.6, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          </div>
        </div>
      </div>

      {/* Status message */}
      <p className="text-slate-400 text-sm font-medium mb-8 tracking-wide">
        {message}
      </p>

      {/* Brain fact */}
      <div className="max-w-md text-center">
        <p className="text-xs text-accent uppercase tracking-widest mb-3">
          Did you know?
        </p>
        <AnimatePresence mode="wait">
          <motion.p
            key={fact}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4 }}
            className="text-slate-400 text-sm leading-relaxed"
          >
            {fact}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default BrainFactLoader;
