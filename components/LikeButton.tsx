"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { Heart } from "lucide-react";
import { toggleLikeAction } from "@/lib/actions/like";

type LikeButtonProps = {
  trophyId: string;
  initialCount: number;
  initialLiked: boolean;
};

// A small symmetric burst of hearts flying outward from the button's center.
const BURST_PARTICLES = [
  { x: -16, y: -16 },
  { x: 16, y: -18 },
  { x: -22, y: 2 },
  { x: 22, y: 4 },
  { x: 0, y: -26 },
];

export function LikeButton({ trophyId, initialCount, initialLiked }: LikeButtonProps) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [burstKey, setBurstKey] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();
  const t = useTranslations("like");

  function handleClick(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    const nextLiked = !liked;
    setLiked(nextLiked);
    setCount((c) => c + (nextLiked ? 1 : -1));
    if (nextLiked) {
      setBurstKey(Date.now());
    }
    startTransition(async () => {
      await toggleLikeAction(trophyId);
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      aria-pressed={liked}
      aria-label={liked ? t("unlikeAria") : t("likeAria")}
      className={`relative flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition-colors disabled:opacity-60 ${
        liked ? "bg-red-500/10 text-red-500" : "bg-border/60 text-foreground-soft"
      }`}
    >
      <motion.span
        key={liked ? "liked" : "unliked"}
        initial={liked ? { scale: 0.4, rotate: -20 } : false}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 600, damping: 12 }}
        className="inline-flex"
      >
        <Heart size={14} fill={liked ? "currentColor" : "none"} />
      </motion.span>
      {count}

      <AnimatePresence>
        {burstKey !== null && (
          <span className="absolute inset-0 pointer-events-none" aria-hidden="true">
            {BURST_PARTICLES.map((p, i) => (
              <motion.span
                key={`${burstKey}-${i}`}
                className="absolute left-1/2 top-1/2 text-red-400"
                initial={{ x: -5, y: -5, opacity: 1, scale: 0.5 }}
                animate={{ x: p.x - 5, y: p.y - 5, opacity: 0, scale: 1 }}
                transition={{ duration: 0.55, ease: "easeOut", delay: i * 0.02 }}
                onAnimationComplete={i === 0 ? () => setBurstKey(null) : undefined}
              >
                <Heart size={10} fill="currentColor" />
              </motion.span>
            ))}
          </span>
        )}
      </AnimatePresence>
    </button>
  );
}
