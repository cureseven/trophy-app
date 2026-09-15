import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { getFollowing } from "@/lib/actions/follow";
import { FollowListItem } from "@/components/FollowListItem";

export default async function FollowingPage() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    redirect("/login");
  }

  const following = await getFollowing(userId);

  return (
    <main className="flex-1 w-full max-w-md mx-auto px-4 py-8">
      <Link href="/settings" className="inline-flex items-center gap-1 text-sm text-foreground-soft mb-4">
        <ArrowLeft size={16} /> 設定に戻る
      </Link>
      <h1 className="text-2xl font-extrabold text-foreground mb-6">フォロー中</h1>

      {following.length === 0 ? (
        <p className="text-center text-foreground-soft py-16">まだ誰もフォローしていません</p>
      ) : (
        <div className="space-y-2">
          {following.map((entry) => (
            <FollowListItem key={entry.id} entry={entry} currentUserId={userId} />
          ))}
        </div>
      )}
    </main>
  );
}
