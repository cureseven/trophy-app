import { auth } from "@/auth";
import { getTrophies, getCategoriesWithCounts } from "@/lib/actions/trophy";
import { getFollowCounts } from "@/lib/actions/follow";
import { HomeView } from "@/components/HomeView";

export default async function HomePage() {
  const session = await auth();
  const userId = session?.user?.id ?? "";
  const [trophies, categories, followCounts] = await Promise.all([
    getTrophies(),
    getCategoriesWithCounts(),
    getFollowCounts(userId),
  ]);

  return (
    <HomeView
      username={session?.user?.name ?? ""}
      trophies={trophies}
      categories={categories}
      followerCount={followCounts.followers}
      followingCount={followCounts.following}
    />
  );
}
