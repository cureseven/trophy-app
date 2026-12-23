"use client";

import { useState, useTransition } from "react";
import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { FollowListItem } from "@/components/FollowListItem";
import { searchUserAction, type SearchUserResult } from "@/lib/actions/follow";
import type { FollowListEntry } from "@/lib/queries/follow";

type FollowListWithSearchProps = {
  entries: FollowListEntry[];
  currentUserId: string;
  emptyMessage: string;
};

export function FollowListWithSearch({ entries, currentUserId, emptyMessage }: FollowListWithSearchProps) {
  const [query, setQuery] = useState("");
  const [search, setSearch] = useState<(SearchUserResult & { query: string }) | null>(null);
  const [isSearching, startSearch] = useTransition();
  const trimmedQuery = query.trim().toLowerCase();
  const t = useTranslations("follow");

  const filtered = trimmedQuery
    ? entries.filter((entry) => entry.username.toLowerCase().includes(trimmedQuery))
    : entries;

  // 入力を変えたら、前の検索結果は表示しない
  const result = search?.query === trimmedQuery ? search : null;
  const found = result?.user && !filtered.some((entry) => entry.id === result.user?.id) ? result.user : null;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!trimmedQuery) {
      return;
    }
    startSearch(async () => {
      const next = await searchUserAction(trimmedQuery);
      setSearch({ ...next, query: trimmedQuery });
    });
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="flex items-center gap-2 mb-4">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-soft" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            autoCapitalize="none"
            autoCorrect="off"
            maxLength={30}
            className="w-full rounded-xl border border-border bg-background pl-9 pr-4 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
        <button
          type="submit"
          disabled={!trimmedQuery || isSearching}
          className="rounded-full bg-accent hover:bg-accent-strong transition-colors text-white font-bold px-4 py-2 text-sm whitespace-nowrap disabled:opacity-60"
        >
          {t("search")}
        </button>
      </form>

      <div className="space-y-4">
        {entries.length === 0 && !trimmedQuery && (
          <p className="text-center text-foreground-soft py-16">{emptyMessage}</p>
        )}

        {filtered.length > 0 && (
          <div className="space-y-2">
            {filtered.map((entry) => (
              <FollowListItem key={entry.id} entry={entry} currentUserId={currentUserId} />
            ))}
          </div>
        )}

        {found && (
          <div>
            <p className="text-xs font-bold text-foreground-soft mb-2">{t("searchResult")}</p>
            <FollowListItem key={found.id} entry={found} currentUserId={currentUserId} />
          </div>
        )}

        {result && !result.user && filtered.length === 0 && (
          <p className="text-center text-foreground-soft py-8 text-sm">{result.error ?? t("noResults")}</p>
        )}
        {result?.error && filtered.length > 0 && (
          <p className="text-center text-foreground-soft text-sm">{result.error}</p>
        )}
        {!result && trimmedQuery && filtered.length === 0 && (
          <p className="text-center text-foreground-soft py-8 text-sm">{t("searchHint")}</p>
        )}
      </div>
    </div>
  );
}
