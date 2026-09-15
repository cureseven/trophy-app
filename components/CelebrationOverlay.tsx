"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { TrophyMascot } from "@/components/TrophyMascot";
import {
  DEFAULT_MASCOT_COLOR,
  DEFAULT_MASCOT_EXPRESSION,
  type MascotColorKey,
  type MascotExpressionKey,
} from "@/lib/mascot-presets";

const CONFETTI_EMOJI = ["🎉", "✨", "⭐", "💛"];

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 999) * 10000;
  return x - Math.floor(x);
}

type CelebrationOverlayProps = {
  onDone: () => void;
  message?: string;
  mascotColor?: MascotColorKey;
  mascotExpression?: MascotExpressionKey;
};

export function CelebrationOverlay({
  onDone,
  message,
  mascotColor = DEFAULT_MASCOT_COLOR,
  mascotExpression = DEFAULT_MASCOT_EXPRESSION,
}: CelebrationOverlayProps) {
  const t = useTranslations("celebration");
  const resolvedMessage = message ?? t("defaultMessage");

  useEffect(() => {
    const timer = setTimeout(onDone, 1900);
    return () => clearTimeout(timer);
  }, [onDone]);

  const pieces = Array.from({ length: 22 }, (_, i) => ({
    id: i,
    left: pseudoRandom(i + 1) * 100,
    delay: pseudoRandom(i + 40) * 0.5,
    isMascot: i % 5 === 0,
    emoji: CONFETTI_EMOJI[i % CONFETTI_EMOJI.length],
    duration: 1.3 + pseudoRandom(i + 80) * 0.8,
  }));

  return (
    <div className="fixed inset-0 z-50 pointer-events-none overflow-hidden">
      {pieces.map((p) => (
        <motion.div
          key={p.id}
          className="absolute"
          style={{ left: `${p.left}%`, top: "-10%" }}
          initial={{ y: 0, opacity: 0, rotate: 0 }}
          animate={{ y: "110vh", opacity: [0, 1, 1, 0], rotate: 180 }}
          transition={{ duration: p.duration, delay: p.delay, ease: "easeIn" }}
        >
          {p.isMascot ? (
            <TrophyMascot size={28} color={mascotColor} expression={mascotExpression} />
          ) : (
            <span className="text-2xl">{p.emoji}</span>
          )}
        </motion.div>
      ))}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 14 }}
          className="bg-card rounded-3xl px-10 py-7 shadow-xl border border-border text-center"
        >
          <TrophyMascot
            size={64}
            color={mascotColor}
            expression={mascotExpression}
            className="mx-auto mb-2"
          />
          <p className="text-xl font-bold text-foreground">{resolvedMessage}</p>
        </motion.div>
      </div>
    </div>
  );
}
