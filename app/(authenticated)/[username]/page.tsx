import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { getPublicProfile, getTotalTrophyCount } from "@/lib/actions/profile";
import { getFollowCounts, isFollowing } from "@/lib/actions/follow";
import { JarVisual } from "@/components/JarVisual";
import { FollowButton } from "@/components/FollowButton";

export default async function UserProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await getPublicProfile(username);
  if (!profile) {
    notFound();
  }

  const session = await auth();
  const isSelf = session?.user?.id === profile.id;

  const [totalCount, counts, followingAlready] = await Promise.all([
    getTotalTrophyCount(profile.id),
    getFollowCounts(profile.id),
    isSelf ? Promise.resolve(false) : isFollowing(profile.id),
  ]);

  return (
    <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-8 pb-24 flex flex-col items-center gap-8">
      <Link
        href={isSelf ? "/settings" : "/"}
        className="self-start inline-flex items-center gap-1 text-sm text-foreground-soft"
      >
        <ArrowLeft size={16} /> {isSelf ? "設定に戻る" : "ホームに戻る"}
      </Link>

      <div className="w-full flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">{profile.username}</h1>
          <div className="flex gap-4 text-sm text-foreground-soft mt-1">
            <span>フォロワー {counts.followers}</span>
            <span>フォロー中 {counts.following}</span>
          </div>
        </div>
        {!isSelf && (
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={`/${profile.username}/gift`}
              className="rounded-full bg-accent hover:bg-accent-strong transition-colors text-white font-bold px-4 py-2 text-sm whitespace-nowrap"
            >
              トロフィーをあげる
            </Link>
            <FollowButton targetUserId={profile.id} initialIsFollowing={followingAlready} />
          </div>
        )}
      </div>

      <Link href={`/${profile.username}/trophies`} className="flex flex-col items-center gap-3 group">
        <div className="transition-transform group-hover:scale-105">
          <JarVisual
            count={totalCount}
            size="large"
            mascotColor={profile.mascotColor}
            mascotExpression={profile.mascotExpression}
          />
        </div>
        <p className="text-3xl font-extrabold text-foreground">
          {totalCount}
          <span className="text-base font-bold text-foreground-soft ml-1">個</span>
        </p>
        <p className="text-sm text-foreground-soft">タップして一覧を見る</p>
      </Link>
    </main>
  );
}
