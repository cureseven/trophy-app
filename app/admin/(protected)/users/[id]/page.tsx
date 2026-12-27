import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Avatar } from "@/components/admin/Avatar";
import { DeleteUserForm } from "@/components/admin/DeleteUserForm";
import { PageHeader } from "@/components/admin/PageHeader";
import { Pagination } from "@/components/admin/Pagination";
import { UserTrophyList } from "@/components/admin/UserTrophyList";
import { card, plainButton } from "@/components/admin/styles";
import { formatDateTime, parsePage } from "@/lib/admin/format";
import { ADMIN_PAGE_SIZE, getAdminUser, getAdminUserTrophies } from "@/lib/admin/queries";

export default async function AdminUserPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const page = parsePage(query.page);
  const user = await getAdminUser(id);
  if (!user) {
    notFound();
  }
  const trophies = await getAdminUserTrophies(user.id, page);

  return (
    <main className="space-y-4">
      <Link href="/users" className={plainButton}>
        <ArrowLeft size={14} aria-hidden />
        ユーザー一覧
      </Link>
      <PageHeader title="ユーザーの詳細" />
      <div className={`${card} flex items-center gap-3`}>
        <Avatar name={user.username} />
        <div className="min-w-0">
          <p className="font-bold text-foreground break-all">{user.username}</p>
          <p className="text-sm text-foreground-soft break-all">{user.email}</p>
          <p className="text-sm text-foreground-soft">
            登録 {formatDateTime(user.createdAt)} ・ トロフィー {user._count.trophies}
          </p>
        </div>
      </div>
      <section>
        <PageHeader title="トロフィー" count={`${user._count.trophies} 件`} />
        <UserTrophyList trophies={trophies} />
        <Pagination page={page} total={user._count.trophies} pageSize={ADMIN_PAGE_SIZE} params={{}} />
      </section>
      <div className="rounded-2xl border-2 border-red-200 bg-card p-4">
        <h2 className="text-sm font-bold text-red-600 mb-1">アカウントの削除</h2>
        <p className="text-xs text-foreground-soft mb-3">
          トロフィー、カテゴリ、フォロー、いいねも削除されます。元に戻せません。
        </p>
        <DeleteUserForm userId={user.id} username={user.username} />
      </div>
    </main>
  );
}
