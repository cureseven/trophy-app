import { notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { getPublicProfile, getPublicTrophies } from "@/lib/actions/profile";
import { getFollowCounts, isFollowing } from "@/lib/actions/follow";
import { TrophyCard } from "@/components/TrophyCard";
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

  const [trophies, counts, followingAlready] = await Promise.all([
    getPublicTrophies(profile.id),
    getFollowCounts(profile.id),
    isSelf ? Promise.resolve(false) : isFollowing(profile.id),
  ]);

  return (
    <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-8 pb-24">
      <div className="flex items-center justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">{profile.username}</h1>
          <div className="flex gap-4 text-sm text-foreground-soft mt-1">
            <span>{trophies.length}個のトロフィー</span>
            <span>フォロワー {counts.followers}</span>
            <span>フォロー中 {counts.following}</span>
          </div>
        </div>
        {isSelf ? (
          <Link
            href="/settings"
            className="rounded-full border border-border text-foreground font-bold px-5 py-2 text-sm hover:bg-background transition-colors shrink-0"
          >
            編集する
          </Link>
        ) : (
          <FollowButton targetUserId={profile.id} initialIsFollowing={followingAlready} />
        )}
      </div>

      {trophies.length === 0 ? (
        <p className="text-center text-foreground-soft py-16">まだ公開トロフィーがありません</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {trophies.map((t) => (
            <TrophyCard key={t.id} trophy={t} />
          ))}
        </div>
      )}
    </main>
  );
}
