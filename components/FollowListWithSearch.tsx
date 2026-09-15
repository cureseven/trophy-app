"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { FollowListItem } from "@/components/FollowListItem";
import type { FollowListEntry } from "@/lib/actions/follow";

type FollowListWithSearchProps = {
  entries: FollowListEntry[];
  currentUserId: string;
  emptyMessage: string;
};

export function FollowListWithSearch({ entries, currentUserId, emptyMessage }: FollowListWithSearchProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return entries;
    }
    return entries.filter((entry) => entry.username.toLowerCase().includes(q));
  }, [entries, query]);

  if (entries.length === 0) {
    return <p className="text-center text-foreground-soft py-16">{emptyMessage}</p>;
  }

  return (
    <div>
      <div className="relative mb-4">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-soft" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ユーザーIDで検索"
          className="w-full rounded-xl border border-border bg-background pl-9 pr-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="text-center text-foreground-soft py-8 text-sm">該当するユーザーが見つかりません</p>
      ) : (
        <div className="space-y-2">
          {filtered.map((entry) => (
            <FollowListItem key={entry.id} entry={entry} currentUserId={currentUserId} />
          ))}
        </div>
      )}
    </div>
  );
}
