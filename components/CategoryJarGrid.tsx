import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { JarVisual, type JarTrophyData } from "@/components/JarVisual";
import type { JarShapeKey } from "@/lib/jar-shapes";

type CategoryData = { id: string; name: string; trophies: JarTrophyData[] };

export function CategoryJarGrid({
  categories,
  jarShape,
}: {
  categories: CategoryData[];
  jarShape: JarShapeKey;
}) {
  const t = useTranslations("categoryGrid");

  if (categories.length === 0) {
    return <p className="text-center text-foreground-soft py-10">{t("empty")}</p>;
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-8 justify-items-center">
      {categories.map((c) => (
        <Link
          key={c.id}
          href={`/trophies?category=${c.id}`}
          className="flex flex-col items-center gap-1 group"
        >
          <div className="transition-transform group-hover:scale-105">
            <JarVisual trophies={c.trophies} shape={jarShape} size="small" />
          </div>
          <p className="font-bold text-sm text-foreground">{c.name}</p>
          <p className="text-xs text-foreground-soft">{t("count", { count: c.trophies.length })}</p>
        </Link>
      ))}
    </div>
  );
}
