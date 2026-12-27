import { notFound } from "next/navigation";
import { DeleteUserForm } from "@/components/admin/DeleteUserForm";
import { card } from "@/components/admin/styles";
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
      <div className={card}>
        <p className="font-bold text-foreground break-all">{user.username}</p>
        <p className="text-sm text-foreground-soft break-all">{user.email}</p>
        <p className="text-sm text-foreground-soft">
          登録 {formatDateTime(user.createdAt)} ・ トロフィー {user._count.trophies}
        </p>
      </div>
      <div className={card}>
        <h2 className="text-sm font-bold text-red-600 mb-1">アカウントの削除</h2>
        <p className="text-xs text-foreground-soft mb-3">
          トロフィー、カテゴリ、フォロー、いいねも削除されます。元に戻せません。
        </p>
        <DeleteUserForm userId={user.id} username={user.username} />
      </div>
    </main>
  );
}
