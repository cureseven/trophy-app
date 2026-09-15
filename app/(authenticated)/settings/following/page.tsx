import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { getFollowing, getDiscoverableUsers } from "@/lib/actions/follow";
import { FollowListWithSearch } from "@/components/FollowListWithSearch";

export default async function FollowingPage() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    redirect("/login");
  }

  const [following, discoverableUsers] = await Promise.all([getFollowing(userId), getDiscoverableUsers()]);

  return (
    <main className="flex-1 w-full max-w-md mx-auto px-4 py-8">
      <Link href="/settings" className="inline-flex items-center gap-1 text-sm text-foreground-soft mb-4">
        <ArrowLeft size={16} /> 設定に戻る
      </Link>
      <h1 className="text-2xl font-extrabold text-foreground mb-6">フォロー中</h1>

      <FollowListWithSearch
        entries={following}
        discoverableUsers={discoverableUsers}
        currentUserId={userId}
        emptyMessage="まだ誰もフォローしていません"
      />
    </main>
  );
}
