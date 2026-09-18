"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Heart } from "lucide-react";
import { toggleLikeAction } from "@/lib/actions/like";

type LikeButtonProps = {
  trophyId: string;
  initialCount: number;
  initialLiked: boolean;
};

export function LikeButton({ trophyId, initialCount, initialLiked }: LikeButtonProps) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [isPending, startTransition] = useTransition();
  const t = useTranslations("like");

  function handleClick(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    const nextLiked = !liked;
    setLiked(nextLiked);
    setCount((c) => c + (nextLiked ? 1 : -1));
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
      className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition-colors disabled:opacity-60 ${
        liked ? "bg-red-500/10 text-red-500" : "bg-border/60 text-foreground-soft"
      }`}
    >
      <Heart size={14} fill={liked ? "currentColor" : "none"} />
      {count}
    </button>
  );
}
