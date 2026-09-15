import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ArrowLeft } from "lucide-react";
import { getTrophyById, getCategoriesWithCounts } from "@/lib/actions/trophy";
import { TrophyForm } from "@/components/TrophyForm";
import { DeleteTrophyButton } from "@/components/DeleteTrophyButton";
import { toMascotColorKey, toMascotExpressionKey } from "@/lib/mascot-presets";

export default async function EditTrophyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [trophy, categories, t] = await Promise.all([
    getTrophyById(id),
    getCategoriesWithCounts(),
    getTranslations("trophyForm"),
  ]);

  if (!trophy) {
    notFound();
  }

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
    </main>
  );
}
