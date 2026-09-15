"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { FollowListItem } from "@/components/FollowListItem";
import type { FollowListEntry } from "@/lib/actions/follow";

type FollowListWithSearchProps = {
  entries: FollowListEntry[];
  discoverableUsers: FollowListEntry[];
  currentUserId: string;
  emptyMessage: string;
};

export function FollowListWithSearch({
  entries,
  discoverableUsers,
  currentUserId,
  emptyMessage,
}: FollowListWithSearchProps) {
  const [query, setQuery] = useState("");
  const trimmedQuery = query.trim().toLowerCase();
  const t = useTranslations("follow");

  const filtered = useMemo(() => {
    if (!trimmedQuery) {
      return entries;
    }
    return entries.filter((entry) => entry.username.toLowerCase().includes(trimmedQuery));
  }, [entries, trimmedQuery]);

  const entryIds = useMemo(() => new Set(entries.map((e) => e.id)), [entries]);

  const discovered = useMemo(() => {
    if (!trimmedQuery) {
      return [];
    }
    return discoverableUsers.filter(
      (u) => !u.isFollowedByMe && !entryIds.has(u.id) && u.username.toLowerCase().includes(trimmedQuery),
    );
  }, [discoverableUsers, entryIds, trimmedQuery]);

  const hasAnyResult = filtered.length > 0 || discovered.length > 0;

  return (
    <div>
      <div className="relative mb-4">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-soft" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              e.currentTarget.blur();
            }
          }}
          placeholder={t("searchPlaceholder")}
          className="w-full rounded-xl border border-border bg-background pl-9 pr-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      {entries.length === 0 && !trimmedQuery ? (
        <p className="text-center text-foreground-soft py-16">{emptyMessage}</p>
      ) : trimmedQuery && !hasAnyResult ? (
        <p className="text-center text-foreground-soft py-8 text-sm">{t("noResults")}</p>
      ) : (
        <div className="space-y-4">
          {filtered.length > 0 && (
            <div className="space-y-2">
              {filtered.map((entry) => (
                <FollowListItem key={entry.id} entry={entry} currentUserId={currentUserId} />
              ))}
            </div>
          )}

          {discovered.length > 0 && (
            <div>
              <p className="text-xs font-bold text-foreground-soft mb-2">{t("notFollowingYet")}</p>
              <div className="space-y-2">
                {discovered.map((entry) => (
                  <FollowListItem key={entry.id} entry={entry} currentUserId={currentUserId} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
