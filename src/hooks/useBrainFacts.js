// Tarang 1.0.0.1 — hooks/useBrainFacts.js
// Returns a random brain/frequency fact — used in loading states

import { useState, useEffect } from "react";

const FACTS = [
  "The human brain has about 86 billion neurons.",
  "Binaural beats were first discovered by Heinrich Wilhelm Dove in 1839.",
  "Beta waves (13–30 Hz) are associated with active thinking and focus.",
  "Alpha waves (8–12 Hz) are linked to relaxed, calm awareness.",
  "Theta waves (4–8 Hz) are associated with deep relaxation and creativity.",
  "The brain can process images seen for as little as 13 milliseconds.",
  "Spaced repetition is one of the most evidence-backed learning techniques.",
  "Sleep consolidates memories — studying before sleep improves retention.",
  "The hippocampus plays a key role in converting short-term to long-term memory.",
  "Active recall is more effective than passive re-reading for retention.",
  "Music at 60 BPM can synchronise brainwaves to Alpha state.",
  "The Pomodoro technique aligns with natural ultradian rhythms of focus.",
  "Interleaving different topics during study improves long-term retention.",
  "The brain uses about 20% of the body's total energy despite being 2% of its weight.",
  "Neuroplasticity allows the brain to rewire itself throughout life.",
  "Flow states are associated with decreased activity in the prefrontal cortex.",
  "Testing yourself (retrieval practice) strengthens memory traces.",
  "The forgetting curve shows 70% of new info is lost within 24 hours without review.",
  "Binaural beats require headphones — speakers cancel the frequency difference.",
  "Delta waves (0.5–4 Hz) dominate during deep dreamless sleep.",
];

const useBrainFacts = (intervalMs = 78000) => {
  const [fact, setFact] = useState(() => FACTS[Math.floor(Math.random() * FACTS.length)]);

  useEffect(() => {
    const timer = setInterval(() => {
      setFact(FACTS[Math.floor(Math.random() * FACTS.length)]);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);

  return fact;
};

export default useBrainFacts;
