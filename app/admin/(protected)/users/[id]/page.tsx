import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Avatar } from "@/components/admin/Avatar";
import { DeleteUserForm } from "@/components/admin/DeleteUserForm";
import { PageHeader } from "@/components/admin/PageHeader";
import { card, plainButton } from "@/components/admin/styles";
import { formatDateTime } from "@/lib/admin/format";
import { getAdminUser } from "@/lib/admin/queries";

export default async function AdminUserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getAdminUser(id);
  if (!user) {
    notFound();
  }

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
