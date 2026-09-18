import { auth } from "@/auth";
import { getTrophies, getCategoriesWithCounts } from "@/lib/actions/trophy";
import { getFollowCounts } from "@/lib/actions/follow";
import { getGivenTrophyCount } from "@/lib/actions/gift";
import { getMyJarShape } from "@/lib/actions/account";
import { AppHeader } from "@/components/AppHeader";
import { HomeView } from "@/components/HomeView";
import { LandingDemo } from "@/components/LandingDemo";

export default async function HomePage() {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return (
      <>
        <AppHeader />
        <LandingDemo />
      </>
    );
  }

  const [trophies, categories, followCounts, givenCount, jarShape] = await Promise.all([
    getTrophies(),
    getCategoriesWithCounts(),
    getFollowCounts(userId),
    getGivenTrophyCount(userId),
    getMyJarShape(),
  ]);

  return (
    <>
      <AppHeader />
      <HomeView
        username={session?.user?.name ?? ""}
        trophies={trophies}
        categories={categories}
        followerCount={followCounts.followers}
        followingCount={followCounts.following}
        givenCount={givenCount}
        jarShape={jarShape}
      />
    </>
  );
}
