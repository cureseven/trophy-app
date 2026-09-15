import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { auth } from "@/auth";
import { getFollowCounts } from "@/lib/actions/follow";

export default async function SettingsPage() {
  const session = await auth();
  const userId = session?.user?.id;
  const username = session?.user?.name;

  if (!userId || !username) {
    redirect("/login");
  }

  const counts = await getFollowCounts(userId);

  return (
    <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-8 pb-24 space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground mb-1">アカウント設定</h1>
        <Link href={`/${username}`} className="text-sm text-accent-strong font-bold">
          公開プロフィールを見る
        </Link>
      </div>

      <section className="flex gap-6">
        <Link href="/settings/followers" className="text-sm text-foreground-soft">
          <span className="font-bold text-lg text-foreground">{counts.followers}</span> フォロワー
        </Link>
        <Link href="/settings/following" className="text-sm text-foreground-soft">
          <span className="font-bold text-lg text-foreground">{counts.following}</span> フォロー中
        </Link>
      </section>

      <section className="space-y-2">
        <Link
          href="/settings/customize"
          className="flex items-center justify-between bg-card rounded-2xl p-4 border border-border hover:bg-background transition-colors"
        >
          <span className="font-bold text-foreground">トロフィーをカスタマイズ</span>
          <ChevronRight size={18} className="text-foreground-soft" />
        </Link>
        <Link
          href="/settings/password"
          className="flex items-center justify-between bg-card rounded-2xl p-4 border border-border hover:bg-background transition-colors"
        >
          <span className="font-bold text-foreground">パスワード変更</span>
          <ChevronRight size={18} className="text-foreground-soft" />
        </Link>
      </section>
    </main>
  );
}
