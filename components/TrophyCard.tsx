import { Heart } from "lucide-react";
import { TrophyVisibilityToggle } from "@/components/TrophyVisibilityToggle";
import { LikeButton } from "@/components/LikeButton";
import { TrophyMascot } from "@/components/TrophyMascot";
import { toMascotColorKey, toMascotExpressionKey } from "@/lib/mascot-presets";

type TrophyCardData = {
  id: string;
  title: string;
  memo?: string | null;
  achievedAt: Date;
  isPublic?: boolean;
  mascotColor: string;
  mascotExpression: string;
  category: { name: string; colorHex: string } | null;
};

function formatDate(date: Date): string {
  return `${date.getUTCFullYear()}/${date.getUTCMonth() + 1}/${date.getUTCDate()}`;
}

export function TrophyCard({
  trophy,
  showVisibilityToggle,
  likeCount,
  likedByMe,
  canLike,
}: {
  trophy: TrophyCardData;
  showVisibilityToggle?: boolean;
  likeCount?: number;
  likedByMe?: boolean;
  canLike?: boolean;
}) {
  return (
    <div className="bg-card rounded-2xl p-4 shadow-sm border border-border flex flex-col items-center text-center gap-2 transition-shadow hover:shadow-md">
      <TrophyMascot
        size={48}
        color={toMascotColorKey(trophy.mascotColor)}
        expression={toMascotExpressionKey(trophy.mascotExpression)}
      />
      <p className="font-bold text-foreground text-sm leading-snug break-words w-full">
        {trophy.title}
      </p>
      {trophy.memo && (
        <p className="text-xs text-foreground-soft leading-snug break-words w-full whitespace-pre-wrap">
          {trophy.memo}
        </p>
      )}
      {trophy.category && (
        <span
          className="text-[10px] px-2 py-0.5 rounded-full font-medium"
          style={{ backgroundColor: `${trophy.category.colorHex}33`, color: "var(--accent-strong)" }}
        >
          {trophy.category.name}
        </span>
      )}
      <p className="text-xs text-foreground-soft">{formatDate(trophy.achievedAt)}</p>
      {showVisibilityToggle && trophy.isPublic !== undefined && (
        <TrophyVisibilityToggle trophyId={trophy.id} initialIsPublic={trophy.isPublic} />
      )}
      {likeCount !== undefined &&
        (canLike ? (
          <LikeButton trophyId={trophy.id} initialCount={likeCount} initialLiked={Boolean(likedByMe)} />
        ) : (
          <span className="flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold bg-border/60 text-foreground-soft">
            <Heart size={14} fill={likedByMe ? "currentColor" : "none"} />
            {likeCount}
          </span>
        ))}
    </div>
  );
}
