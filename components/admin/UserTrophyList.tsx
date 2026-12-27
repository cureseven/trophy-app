import { Lock } from "lucide-react";
import { card } from "@/components/admin/styles";
import { formatDateTime } from "@/lib/admin/format";
import type { AdminUserTrophy } from "@/lib/admin/queries";

const BADGES: Record<AdminUserTrophy["visibility"], { label: string; className: string }> = {
  public: { label: "公開", className: "bg-background-alt text-accent-strong" },
  private: { label: "非公開", className: "bg-background text-foreground-soft" },
  hidden: { label: "非公開(管理者)", className: "bg-red-50 text-red-600" },
};

export function UserTrophyList({ trophies }: { trophies: AdminUserTrophy[] }) {
  if (trophies.length === 0) {
    return <p className={`${card} text-sm text-foreground-soft`}>ありません</p>;
  }
  return (
    <ul className={`${card} divide-y divide-border py-1`}>
      {trophies.map((trophy) => {
        const badge = BADGES[trophy.visibility];
        return (
          <li key={trophy.id} className="flex items-start gap-3 py-3">
            <div className="min-w-0 flex-1">
              {trophy.visibility === "private" ? (
                <p className="flex items-center gap-1.5 text-sm text-foreground-soft">
                  <Lock size={14} aria-hidden />
                  中身は表示しません
                </p>
              ) : (
                <>
                  <p className="text-sm font-bold text-foreground break-words">{trophy.title}</p>
                  {trophy.memo && (
                    <p className="text-sm text-foreground-soft break-words whitespace-pre-wrap">{trophy.memo}</p>
                  )}
                </>
              )}
              <p className="text-xs text-foreground-soft">{formatDateTime(trophy.createdAt)}</p>
            </div>
            <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badge.className}`}>
              {badge.label}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
