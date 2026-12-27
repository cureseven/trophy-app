import Link from "next/link";
import { ChevronRight, Search, Trophy } from "lucide-react";
import { Avatar } from "@/components/admin/Avatar";
import { PageHeader } from "@/components/admin/PageHeader";
import { Pagination } from "@/components/admin/Pagination";
import { card, input, primaryButton } from "@/components/admin/styles";
import { formatDateTime, parsePage } from "@/lib/admin/format";
import { ADMIN_PAGE_SIZE, getAdminUsers } from "@/lib/admin/queries";

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const page = parsePage(params.page);
  const { total, users } = await getAdminUsers(query, page);

  return (
    <main>
      <PageHeader title="ユーザー" count={`${total} 人`} />
      <form method="get" className={`${card} flex gap-2 mb-3`}>
        <input name="q" type="search" defaultValue={query} placeholder="ユーザーIDかメールで検索" className={input} />
        <button type="submit" className={`${primaryButton} whitespace-nowrap`}>
          <Search size={16} aria-hidden />
          検索
        </button>
      </form>
      <ul className="space-y-2">
        {users.map((user) => (
          <li key={user.id}>
            <Link href={`/users/${user.id}`} className={`${card} flex items-center gap-3 hover:border-accent-soft`}>
              <Avatar name={user.username} />
              <div className="min-w-0 flex-1">
                <p className="font-bold text-foreground break-all">{user.username}</p>
                <p className="text-xs text-foreground-soft break-all">{user.email}</p>
                <p className="text-xs text-foreground-soft">登録 {formatDateTime(user.createdAt)}</p>
              </div>
              <span className="flex shrink-0 items-center gap-1 rounded-full bg-background-alt px-2.5 py-1 text-xs font-bold text-accent-strong">
                <Trophy size={12} aria-label="トロフィー" />
                {user._count.trophies}
              </span>
              <ChevronRight size={18} aria-hidden className="shrink-0 text-foreground-soft" />
            </Link>
          </li>
        ))}
      </ul>
      <Pagination page={page} total={total} pageSize={ADMIN_PAGE_SIZE} params={query ? { q: query } : {}} />
    </main>
  );
}
