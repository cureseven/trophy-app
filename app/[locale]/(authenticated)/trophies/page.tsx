import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ArrowLeft, Plus } from "lucide-react";
import { getTrophies, getCategoriesWithCounts } from "@/lib/actions/trophy";
import { getLikeCounts, getMyLikedTrophyIds } from "@/lib/actions/like";
import { TrophyCard } from "@/components/TrophyCard";

export default async function TrophiesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const categoryId = params.category;
  const [trophies, categories, t] = await Promise.all([
    getTrophies(categoryId),
    getCategoriesWithCounts(),
    getTranslations("trophyList"),
  ]);
  const activeCategory = categories.find((c) => c.id === categoryId);
  const trophyIds = trophies.map((trophy) => trophy.id);
  const [likeCounts, likedIds] = await Promise.all([
    getLikeCounts(trophyIds),
    getMyLikedTrophyIds(trophyIds),
  ]);

  return (
    <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-8 pb-24">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-foreground-soft mb-4"
      >
        <ArrowLeft size={16} /> {t("backHome")}
      </Link>
      <h1 className="text-2xl font-extrabold text-foreground mb-1">
        {activeCategory ? t("categoryTrophies", { category: activeCategory.name }) : t("allTrophies")}
      </h1>
      <p className="text-sm text-foreground-soft mb-6">{t("count", { count: trophies.length })}</p>

      {trophies.length === 0 ? (
        <p className="text-center text-foreground-soft py-16">{t("empty")}</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {trophies.map((trophy) => (
            <Link key={trophy.id} href={`/trophies/${trophy.id}/edit`} className="block">
              <TrophyCard
                trophy={trophy}
                showVisibilityToggle
                likeCount={likeCounts[trophy.id] ?? 0}
                likedByMe={likedIds.has(trophy.id)}
                canLike
              />
            </Link>
          ))}
        </div>
      )}

      <Link
        href="/trophies/new"
        className="fixed bottom-8 right-8 bg-accent hover:bg-accent-strong transition-colors text-white rounded-full p-4 shadow-lg"
        aria-label={t("addAria")}
      >
        <Plus size={28} />
      </Link>
    </main>
  );
}
