import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { getPublicProfile, getPublicTrophies } from "@/lib/actions/profile";
import { getLikeCounts, getMyLikedTrophyIds } from "@/lib/actions/like";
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

  const session = await auth();
  const isSelf = session?.user?.id === profile.id;

  const [trophies, tProfile, tList, tHome] = await Promise.all([
    getPublicTrophies(profile.id),
    getTranslations("profile"),
    getTranslations("trophyList"),
    getTranslations("home"),
  ]);

  const trophyIds = trophies.map((trophy) => trophy.id);
  const [likeCounts, likedIds] = await Promise.all([
    getLikeCounts(trophyIds),
    getMyLikedTrophyIds(trophyIds),
  ]);

  return (
    <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-8 pb-24">
      <Link
        href={`/${profile.username}`}
        className="inline-flex items-center gap-1 text-sm text-foreground-soft mb-4"
      >
        <ArrowLeft size={16} /> {tProfile("backHome")}
      </Link>
      <h1 className="text-2xl font-extrabold text-foreground mb-1">
        {tHome("title", { username: profile.username })}
      </h1>
      <p className="text-sm text-foreground-soft mb-6">{tList("count", { count: trophies.length })}</p>

      {trophies.length === 0 ? (
        <p className="text-center text-foreground-soft py-16">{tList("emptyPublic")}</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {trophies.map((trophy) => (
            <TrophyCard
              key={trophy.id}
              trophy={trophy}
              likeCount={likeCounts[trophy.id] ?? 0}
              likedByMe={likedIds.has(trophy.id)}
              canLike={!isSelf}
            />
          ))}
        </div>
      )}
    </main>
  );
}
