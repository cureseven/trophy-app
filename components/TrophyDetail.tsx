"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Pencil, X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { TrophyForm } from "@/components/TrophyForm";
import { DeleteTrophyButton } from "@/components/DeleteTrophyButton";
import { TrophyMascot } from "@/components/TrophyMascot";
import { LinkifiedText } from "@/components/LinkifiedText";
import type { MascotColorKey, MascotExpressionKey } from "@/lib/mascot-presets";

type TrophyDetailData = {
  id: string;
  title: string;
  memo: string | null;
  achievedAt: Date;
  categoryId: string | null;
  givenByUsername: string | null;
};

type TrophyDetailProps = {
  trophy: TrophyDetailData;
  categories: { id: string; name: string }[];
  category: { name: string; colorHex: string } | null;
  mascotColor: MascotColorKey;
  mascotExpression: MascotExpressionKey;
  readOnly?: boolean;
};

function formatDate(date: Date): string {
  return `${date.getUTCFullYear()}/${date.getUTCMonth() + 1}/${date.getUTCDate()}`;
}

export function TrophyDetail({
  trophy,
  categories,
  category,
  mascotColor,
  mascotExpression,
  readOnly = false,
}: TrophyDetailProps) {
  const [isEditing, setIsEditing] = useState(false);
  const t = useTranslations("trophyForm");

  return (
    <div className="relative">
      {!readOnly && (
        <button
          type="button"
          onClick={() => setIsEditing((prev) => !prev)}
          aria-label={isEditing ? t("cancelEditAria") : t("editAria")}
          className="absolute top-4 right-4 z-10 rounded-full p-2 text-foreground-soft hover:text-foreground hover:bg-background transition-colors"
        >
          {isEditing ? <X size={18} /> : <Pencil size={18} />}
        </button>
      )}

      {isEditing ? (
        <>
          <TrophyForm
            categories={categories}
            trophy={trophy}
            mascotColor={mascotColor}
            mascotExpression={mascotExpression}
          />
          <div className="mt-4">
            <DeleteTrophyButton trophyId={trophy.id} />
          </div>
        </>
      ) : (
        <div className="space-y-4 bg-card rounded-3xl p-6 shadow-sm border border-border text-center">
          <div className="flex justify-center">
            <TrophyMascot size={80} color={mascotColor} expression={mascotExpression} />
          </div>

          {trophy.givenByUsername && (
            <p className="text-sm text-accent-strong bg-accent-soft/30 rounded-lg px-3 py-2">
              {t.rich("givenBy", {
                username: trophy.givenByUsername,
                link: (chunks) => (
                  <Link href={`/${trophy.givenByUsername}`} className="font-bold hover:underline">
                    {chunks}
                  </Link>
                ),
              })}
            </p>
          )}

          <h2 className="text-xl font-extrabold text-foreground break-words">{trophy.title}</h2>

          {trophy.memo && (
            <p className="text-sm text-foreground-soft leading-relaxed whitespace-pre-wrap break-words">
              <LinkifiedText text={trophy.memo} />
            </p>
          )}

          <div className="flex items-center justify-center gap-2 flex-wrap">
            <span className="text-xs text-foreground-soft">{formatDate(trophy.achievedAt)}</span>
            {category && (
              <span
                className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                style={{ backgroundColor: `${category.colorHex}33`, color: "var(--accent-strong)" }}
              >
                {category.name}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
