import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { getFollowers, getDiscoverableUsers } from "@/lib/actions/follow";
import { FollowListWithSearch } from "@/components/FollowListWithSearch";

export default async function FollowersPage() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    redirect("/login");
  }

  const [followers, discoverableUsers] = await Promise.all([getFollowers(userId), getDiscoverableUsers()]);

  return (
    <main className="flex-1 w-full max-w-md mx-auto px-4 py-8">
      <Link href="/settings" className="inline-flex items-center gap-1 text-sm text-foreground-soft mb-4">
        <ArrowLeft size={16} /> 設定に戻る
      </Link>
      <h1 className="text-2xl font-extrabold text-foreground mb-6">フォロワー</h1>

      <FollowListWithSearch
        entries={followers}
        discoverableUsers={discoverableUsers}
        currentUserId={userId}
        emptyMessage="まだフォロワーがいません"
      />
    </main>
  );
}
