import { auth } from "@/auth";
import { getTrophies, getCategoriesWithCounts, getReceivedTrophyMascots } from "@/lib/queries/trophy";
import { getFollowCounts } from "@/lib/queries/follow";
import { getGivenTrophyCount } from "@/lib/queries/gift";
import { getMyJarShape } from "@/lib/queries/account";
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

  const [trophies, categories, receivedTrophies, followCounts, givenCount, jarShape] = await Promise.all([
    getTrophies(),
    getCategoriesWithCounts(),
    getReceivedTrophyMascots(),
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
        receivedTrophies={receivedTrophies}
        followerCount={followCounts.followers}
        followingCount={followCounts.following}
        givenCount={givenCount}
        jarShape={jarShape}
      />
    </>
  );
}
