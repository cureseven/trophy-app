"use client";

import { useState, useTransition } from "react";
import { toggleTrophyVisibilityAction } from "@/lib/actions/trophy";

type TrophyVisibilityToggleProps = {
  trophyId: string;
  initialIsPublic: boolean;
};

export function TrophyVisibilityToggle({ trophyId, initialIsPublic }: TrophyVisibilityToggleProps) {
  const [isPublic, setIsPublic] = useState(initialIsPublic);
  const [isPending, startTransition] = useTransition();

  function handleToggle(e: React.MouseEvent<HTMLButtonElement>) {
    e.preventDefault();
    e.stopPropagation();
    const next = !isPublic;
    setIsPublic(next);
    startTransition(async () => {
      await toggleTrophyVisibilityAction(trophyId, next);
    });
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isPending}
      aria-pressed={isPublic}
      aria-label={isPublic ? "公開中(タップで非公開にする)" : "非公開(タップで公開にする)"}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-60 ${
        isPublic ? "bg-accent" : "bg-border"
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          isPublic ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}
