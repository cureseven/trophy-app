import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getPublicProfile, getPublicTrophies } from "@/lib/actions/profile";
import { TrophyCard } from "@/components/TrophyCard";

export default async function UserTrophiesPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await getPublicProfile(username);
  if (!profile) {
    notFound();
  }

  const trophies = await getPublicTrophies(profile.id);

  return (
    <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-8 pb-24">
      <Link
        href={`/${profile.username}`}
        className="inline-flex items-center gap-1 text-sm text-foreground-soft mb-4"
      >
        <ArrowLeft size={16} /> プロフィールに戻る
      </Link>
      <h1 className="text-2xl font-extrabold text-foreground mb-1">{profile.username} のトロフィー</h1>
      <p className="text-sm text-foreground-soft mb-6">{trophies.length}個</p>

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
