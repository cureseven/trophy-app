import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getTrophies } from "@/lib/actions/trophy";
import { getFollowCounts } from "@/lib/actions/follow";
import { PasswordChangeForm } from "@/components/PasswordChangeForm";
import { TrophyVisibilityToggle } from "@/components/TrophyVisibilityToggle";

export default async function SettingsPage() {
  const session = await auth();
  const userId = session?.user?.id;
  const username = session?.user?.name;

  if (!userId || !username) {
    redirect("/login");
  }

  const [trophies, counts] = await Promise.all([getTrophies(), getFollowCounts(userId)]);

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

      <section>
        <h2 className="text-lg font-bold text-foreground mb-3">パスワード変更</h2>
        <PasswordChangeForm />
      </section>

      <section>
        <h2 className="text-lg font-bold text-foreground mb-3">トロフィーの公開設定</h2>
        {trophies.length === 0 ? (
          <p className="text-sm text-foreground-soft">まだトロフィーがありません</p>
        ) : (
          <div className="space-y-2">
            {trophies.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between bg-card rounded-2xl p-4 border border-border gap-4"
              >
                <span className="text-sm font-medium text-foreground truncate">{t.title}</span>
                <TrophyVisibilityToggle trophyId={t.id} initialIsPublic={t.isPublic} />
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
