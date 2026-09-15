import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import { getTrophies, getCategoriesWithCounts } from "@/lib/actions/trophy";
import { TrophyCard } from "@/components/TrophyCard";

export default async function TrophiesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const categoryId = params.category;
  const [trophies, categories] = await Promise.all([
    getTrophies(categoryId),
    getCategoriesWithCounts(),
  ]);
  const activeCategory = categories.find((c) => c.id === categoryId);

  return (
    <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-8 pb-24">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-foreground-soft mb-4"
      >
        <ArrowLeft size={16} /> ホームに戻る
      </Link>
      <h1 className="text-2xl font-extrabold text-foreground mb-1">
        {activeCategory ? `${activeCategory.name} のトロフィー` : "すべてのトロフィー"}
      </h1>
      <p className="text-sm text-foreground-soft mb-6">{trophies.length}個</p>

      {trophies.length === 0 ? (
        <p className="text-center text-foreground-soft py-16">まだトロフィーがありません</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {trophies.map((t) => (
            <Link key={t.id} href={`/trophies/${t.id}/edit`} className="block">
              <TrophyCard trophy={t} showVisibilityToggle />
            </Link>
          ))}
        </div>
      )}

      <Link
        href="/trophies/new"
        className="fixed bottom-8 right-8 bg-accent hover:bg-accent-strong transition-colors text-white rounded-full p-4 shadow-lg"
        aria-label="トロフィーを追加"
      >
        <Plus size={28} />
      </Link>
    </main>
  );
}
