"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";

const CONFETTI = ["🎉", "✨", "⭐", "🏆", "💛"];

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 999) * 10000;
  return x - Math.floor(x);
}

type CelebrationOverlayProps = {
  onDone: () => void;
};

export function CelebrationOverlay({ onDone }: CelebrationOverlayProps) {
  useEffect(() => {
    const timer = setTimeout(onDone, 1900);
    return () => clearTimeout(timer);
  }, [onDone]);

  const pieces = Array.from({ length: 22 }, (_, i) => ({
    id: i,
    left: pseudoRandom(i + 1) * 100,
    delay: pseudoRandom(i + 40) * 0.5,
    emoji: CONFETTI[i % CONFETTI.length],
    duration: 1.3 + pseudoRandom(i + 80) * 0.8,
  }));

  return (
    <div className="fixed inset-0 z-50 pointer-events-none overflow-hidden">
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          className="absolute text-2xl"
          style={{ left: `${p.left}%`, top: "-10%" }}
          initial={{ y: 0, opacity: 0, rotate: 0 }}
          animate={{ y: "110vh", opacity: [0, 1, 1, 0], rotate: 180 }}
          transition={{ duration: p.duration, delay: p.delay, ease: "easeIn" }}
        >
          {p.emoji}
        </motion.span>
      ))}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 14 }}
          className="bg-card rounded-3xl px-10 py-7 shadow-xl border border-border text-center"
        >
          <div className="text-5xl mb-2">🏆</div>
          <p className="text-xl font-bold text-foreground">トロフィー獲得！</p>
        </motion.div>
      </div>
    </div>
  );
}
