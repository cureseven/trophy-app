import Link from "next/link";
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
      <form method="get" className="flex gap-2 mb-4">
        <input name="q" type="search" defaultValue={query} placeholder="ユーザーIDかメールで検索" className={input} />
        <button type="submit" className={`${primaryButton} whitespace-nowrap`}>
          検索
        </button>
      </form>
      <p className="text-xs text-foreground-soft mb-2">{total} 人</p>
      <ul className="space-y-2">
        {users.map((user) => (
          <li key={user.id}>
            <Link href={`/users/${user.id}`} className={`${card} block hover:bg-background`}>
              <p className="font-bold text-foreground break-all">{user.username}</p>
              <p className="text-xs text-foreground-soft break-all">{user.email}</p>
              <p className="text-xs text-foreground-soft">
                登録 {formatDateTime(user.createdAt)} ・ トロフィー {user._count.trophies}
              </p>
            </Link>
          </li>
        ))}
      </ul>
      <Pagination page={page} total={total} pageSize={ADMIN_PAGE_SIZE} params={query ? { q: query } : {}} />
    </main>
  );
}
