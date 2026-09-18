import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ArrowLeft } from "lucide-react";
import { getTrophyById, getCategoriesWithCounts } from "@/lib/actions/trophy";
import { getLikers } from "@/lib/actions/like";
import { TrophyForm } from "@/components/TrophyForm";
import { DeleteTrophyButton } from "@/components/DeleteTrophyButton";
import { TrophyMascot } from "@/components/TrophyMascot";
import { toMascotColorKey, toMascotExpressionKey } from "@/lib/mascot-presets";

export default async function EditTrophyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [trophy, categories, t, tLike] = await Promise.all([
    getTrophyById(id),
    getCategoriesWithCounts(),
    getTranslations("trophyForm"),
    getTranslations("like"),
  ]);

  if (!trophy) {
    notFound();
  }

  const likers = await getLikers(id);

  return (
    <main className="flex-1 w-full max-w-md mx-auto px-4 py-8">
      <Link
        href="/trophies"
        className="inline-flex items-center gap-1 text-sm text-foreground-soft mb-4"
      >
        <ArrowLeft size={16} /> {t("backToList")}
      </Link>
      <h1 className="text-2xl font-extrabold text-foreground mb-6">{t("editTitle")}</h1>
      <TrophyForm
        categories={categories}
        trophy={{ ...trophy, givenByUsername: trophy.givenBy?.username ?? null }}
        mascotColor={toMascotColorKey(trophy.mascotColor)}
        mascotExpression={toMascotExpressionKey(trophy.mascotExpression)}
      />
      <div className="mt-4">
        <DeleteTrophyButton trophyId={trophy.id} />
      </div>
      {likers.length > 0 && (
        <div className="mt-6">
          <h2 className="text-sm font-bold text-foreground-soft mb-2">
            {tLike("likersTitle", { count: likers.length })}
          </h2>
          <div className="flex flex-wrap gap-2">
            {likers.map((liker) => (
              <Link
                key={liker.id}
                href={`/${liker.username}`}
                className="flex items-center gap-1 bg-card rounded-full pr-3 pl-1 py-1 border border-border text-xs font-bold text-foreground hover:bg-background transition-colors"
              >
                <TrophyMascot
                  size={20}
                  color={toMascotColorKey(liker.mascotColor)}
                  expression={toMascotExpressionKey(liker.mascotExpression)}
                />
                {liker.username}
              </Link>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
