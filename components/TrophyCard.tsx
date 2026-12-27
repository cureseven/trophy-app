import { Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LinkifiedText } from "@/components/LinkifiedText";
import { TrophyVisibilityToggle } from "@/components/TrophyVisibilityToggle";
import { LikeButton } from "@/components/LikeButton";
import { TrophyMascot } from "@/components/TrophyMascot";
import { toMascotColorKey, toMascotExpressionKey } from "@/lib/mascot-presets";

type TrophyCardData = {
  id: string;
  title: string;
  memo?: string | null;
  givenBy?: { username: string } | null;
  achievedAt: Date;
  isPublic?: boolean;
  hiddenByAdminAt?: Date | null;
  mascotColor: string;
  mascotExpression: string;
  category: { name: string; colorHex: string } | null;
};

function formatDate(date: Date): string {
  return `${date.getUTCFullYear()}/${date.getUTCMonth() + 1}/${date.getUTCDate()}`;
}

export function TrophyCard({
  trophy,
  href,
  showVisibilityToggle,
  likeCount,
  likedByMe,
  canLike,
}: {
  trophy: TrophyCardData;
  href?: string;
  showVisibilityToggle?: boolean;
  likeCount?: number;
  likedByMe?: boolean;
  canLike?: boolean;
}) {
  const t = useTranslations("trophyList");

  return (
    <div className="relative bg-card rounded-2xl p-4 shadow-sm border border-border flex items-start gap-3 transition-shadow hover:shadow-md">
      <TrophyMascot
        size={40}
        color={toMascotColorKey(trophy.mascotColor)}
        expression={toMascotExpressionKey(trophy.mascotExpression)}
        className="shrink-0"
      />
      <div className="flex-1 min-w-0">
        <p className="font-bold text-foreground text-sm leading-snug break-words">
          {href ? (
            <Link href={href} className="after:absolute after:inset-0 after:rounded-2xl">
              {trophy.title}
            </Link>
          ) : (
            trophy.title
          )}
          {trophy.givenBy && (
            <span className="ml-2 text-xs font-light text-accent-strong">
              {t("from", { username: trophy.givenBy.username })}
            </span>
          )}
        </p>
        {trophy.memo && (
          <p className="text-sm text-foreground-soft leading-snug break-words whitespace-pre-wrap mt-1">
            <LinkifiedText text={trophy.memo} />
          </p>
        )}
        <div className="flex items-center gap-2 flex-wrap mt-1.5">
          <span className="text-xs text-foreground-soft">{formatDate(trophy.achievedAt)}</span>
          {trophy.category && (
            <span
              className="text-[10px] px-2 py-0.5 rounded-full font-medium"
              style={{ backgroundColor: `${trophy.category.colorHex}33`, color: "var(--accent-strong)" }}
            >
              {trophy.category.name}
            </span>
          )}
        </div>
      </div>
      <div className="relative z-10 flex flex-col items-end gap-1.5 shrink-0">
        {showVisibilityToggle && trophy.isPublic !== undefined && (
          <TrophyVisibilityToggle
            trophyId={trophy.id}
            initialIsPublic={trophy.isPublic}
            hiddenByAdmin={Boolean(trophy.hiddenByAdminAt)}
          />
        )}
        {likeCount !== undefined &&
          (canLike ? (
            <LikeButton trophyId={trophy.id} initialCount={likeCount} initialLiked={Boolean(likedByMe)} />
          ) : (
            <span className="flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold bg-border/60 text-foreground-soft whitespace-nowrap">
              <Heart size={14} fill={likedByMe ? "currentColor" : "none"} />
              {likeCount}
            </span>
          ))}
      </div>
    </div>
  );
}
