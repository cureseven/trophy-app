import { getLocale, getTranslations } from "next-intl/server";
import { Link, redirect } from "@/i18n/navigation";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { getFollowers, getDiscoverableUsers } from "@/lib/actions/follow";
import { FollowListWithSearch } from "@/components/FollowListWithSearch";

export default async function FollowersPage() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    redirect({ href: "/login", locale: await getLocale() });
    return;
  }

  const [followers, discoverableUsers, tCommon, tFollow] = await Promise.all([
    getFollowers(userId),
    getDiscoverableUsers(),
    getTranslations("common"),
    getTranslations("follow"),
  ]);

  return (
    <main className="flex-1 w-full max-w-md mx-auto px-4 py-8">
      <Link href="/settings" className="inline-flex items-center gap-1 text-sm text-foreground-soft mb-4">
        <ArrowLeft size={16} /> {tCommon("backToSettings")}
      </Link>
      <h1 className="text-2xl font-extrabold text-foreground mb-6">{tFollow("followersTitle")}</h1>

      <FollowListWithSearch
        entries={followers}
        discoverableUsers={discoverableUsers}
        currentUserId={userId}
        emptyMessage={tFollow("emptyFollowers")}
      />
    </main>
  );
}
