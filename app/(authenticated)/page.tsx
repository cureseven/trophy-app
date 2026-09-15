import { auth } from "@/auth";
import { getTrophyCount, getCategoriesWithCounts } from "@/lib/actions/trophy";
import { getFollowCounts } from "@/lib/actions/follow";
import { getMyMascotSettings } from "@/lib/actions/account";
import { HomeView } from "@/components/HomeView";

export default async function HomePage() {
  const session = await auth();
  const userId = session?.user?.id ?? "";
  const [totalCount, categories, followCounts, mascotSettings] = await Promise.all([
    getTrophyCount(),
    getCategoriesWithCounts(),
    getFollowCounts(userId),
    getMyMascotSettings(),
  ]);

  return (
    <HomeView
      username={session?.user?.name ?? ""}
      totalCount={totalCount}
      categories={categories}
      followerCount={followCounts.followers}
      followingCount={followCounts.following}
      mascotColor={mascotSettings.mascotColor}
      mascotExpression={mascotSettings.mascotExpression}
    />
  );
}
