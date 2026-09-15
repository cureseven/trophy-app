"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { followAction, unfollowAction } from "@/lib/actions/follow";

type FollowButtonProps = {
  targetUserId: string;
  initialIsFollowing: boolean;
};

export function FollowButton({ targetUserId, initialIsFollowing }: FollowButtonProps) {
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [isPending, startTransition] = useTransition();
  const t = useTranslations("follow");

  function handleClick(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    const next = !isFollowing;
    setIsFollowing(next);
    startTransition(async () => {
      if (next) {
        await followAction(targetUserId);
      } else {
        await unfollowAction(targetUserId);
      }
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isPending}
      className={
        isFollowing
          ? "rounded-full border border-border text-foreground font-bold px-5 py-2 text-sm hover:bg-background transition-colors disabled:opacity-60"
          : "rounded-full bg-accent hover:bg-accent-strong transition-colors text-white font-bold px-5 py-2 text-sm disabled:opacity-60"
      }
    >
      {isFollowing ? t("following") : t("follow")}
    </button>
  );
}
