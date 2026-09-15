"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { toggleTrophyVisibilityAction } from "@/lib/actions/trophy";

type TrophyVisibilityToggleProps = {
  trophyId: string;
  initialIsPublic: boolean;
};

export function TrophyVisibilityToggle({ trophyId, initialIsPublic }: TrophyVisibilityToggleProps) {
  const [isPublic, setIsPublic] = useState(initialIsPublic);
  const [isPending, startTransition] = useTransition();
  const t = useTranslations("visibility");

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
      aria-label={isPublic ? t("publicAria") : t("privateAria")}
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
