import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ArrowLeft } from "lucide-react";
import { getCategoriesWithCounts } from "@/lib/actions/trophy";
import { getMyMascotSettings } from "@/lib/actions/account";
import { TrophyForm } from "@/components/TrophyForm";

export default async function NewTrophyPage() {
  const [categories, mascotSettings, t] = await Promise.all([
    getCategoriesWithCounts(),
    getMyMascotSettings(),
    getTranslations("trophyForm"),
  ]);

  return (
    <main className="flex-1 w-full max-w-md mx-auto px-4 py-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-foreground-soft mb-4"
      >
        <ArrowLeft size={16} /> {t("backHome")}
      </Link>
      <h1 className="text-2xl font-extrabold text-foreground mb-6">{t("newTitle")}</h1>
      <TrophyForm
        categories={categories}
        mascotColor={mascotSettings.mascotColor}
        mascotExpression={mascotSettings.mascotExpression}
      />
    </main>
  );
}
