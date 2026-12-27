"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Eye, EyeOff } from "lucide-react";
import { toggleTrophyVisibilityAction } from "@/lib/actions/trophy";

type TrophyVisibilityToggleProps = {
  trophyId: string;
  initialIsPublic: boolean;
  hiddenByAdmin: boolean;
};

export function TrophyVisibilityToggle({ trophyId, initialIsPublic, hiddenByAdmin }: TrophyVisibilityToggleProps) {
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

  if (hiddenByAdmin) {
    return (
      <span className="flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold bg-border/60 text-foreground-soft whitespace-nowrap">
        <EyeOff size={14} />
        {t("hiddenByAdmin")}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isPending}
      aria-pressed={isPublic}
      aria-label={isPublic ? t("publicAria") : t("privateAria")}
      className={`flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition-colors disabled:opacity-60 ${
        isPublic ? "bg-accent-soft/40 text-accent-strong" : "bg-border/60 text-foreground-soft"
      }`}
    >
      {isPublic ? <Eye size={14} /> : <EyeOff size={14} />}
      {isPublic ? t("public") : t("private")}
    </button>
  );
}
