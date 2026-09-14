import { auth } from "@/auth";
import { getTrophyCount, getCategoriesWithCounts } from "@/lib/actions/trophy";
import { HomeView } from "@/components/HomeView";

export default async function HomePage() {
  const session = await auth();
  const [totalCount, categories] = await Promise.all([
    getTrophyCount(),
    getCategoriesWithCounts(),
  ]);

  return (
    <HomeView
      username={session?.user?.name ?? ""}
      totalCount={totalCount}
      categories={categories}
    />
  );
}
