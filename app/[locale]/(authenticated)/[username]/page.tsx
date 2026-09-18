import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { getPublicProfile, getAllTrophyMascots } from "@/lib/actions/profile";
import { getFollowCounts, isFollowing } from "@/lib/actions/follow";
import { getGivenTrophyCount } from "@/lib/actions/gift";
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

  const [trophies, counts, givenCount, followingAlready, t] = await Promise.all([
    getAllTrophyMascots(profile.id),
    getFollowCounts(profile.id),
    getGivenTrophyCount(profile.id),
    isSelf ? Promise.resolve(false) : isFollowing(profile.id),
    getTranslations("profile"),
  ]);

  return (
    <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-8 pb-24 flex flex-col items-center gap-8">
      <Link
        href={isSelf ? "/settings" : "/"}
        className="self-start inline-flex items-center gap-1 text-sm text-foreground-soft"
      >
        <ArrowLeft size={16} /> {isSelf ? t("backSettings") : t("backHome")}
      </Link>

      <div className="w-full flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">{profile.username}</h1>
          <div className="flex gap-4 text-sm text-foreground-soft mt-1">
            <span>{t("followers", { count: counts.followers })}</span>
            <span>{t("following", { count: counts.following })}</span>
            {isSelf ? (
              <Link href="/settings/given" className="hover:text-foreground transition-colors">
                {t("given", { count: givenCount })}
              </Link>
            ) : (
              <span>{t("given", { count: givenCount })}</span>
            )}
          </div>
        </div>
        {!isSelf && session && (
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={`/${profile.username}/gift`}
              className="rounded-full bg-accent hover:bg-accent-strong transition-colors text-white font-bold px-4 py-2 text-sm whitespace-nowrap"
            >
              {t("giveButton")}
            </Link>
            <FollowButton targetUserId={profile.id} initialIsFollowing={followingAlready} />
          </div>
        )}
        {!isSelf && !session && (
          <Link
            href="/login"
            className="rounded-full border border-border text-foreground font-bold px-4 py-2 text-sm whitespace-nowrap hover:bg-background transition-colors shrink-0"
          >
            {t("loginToInteract")}
          </Link>
        )}
      </div>

      <Link href={`/${profile.username}/trophies`} className="flex flex-col items-center gap-3 group">
        <div className="transition-transform group-hover:scale-105">
          <JarVisual trophies={trophies} shape={profile.jarShape} size="large" />
        </div>
        <p className="text-3xl font-extrabold text-foreground">{t("count", { count: trophies.length })}</p>
        <p className="text-sm text-foreground-soft">{t("tapToViewList")}</p>
      </Link>
    </main>
  );
}
