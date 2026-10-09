import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { JarVisual, type JarTrophyData } from "@/components/JarVisual";
import { RECEIVED_JAR_ID } from "@/lib/received-jar";
import type { JarShapeKey } from "@/lib/jar-shapes";

type CategoryData = { id: string; name: string; trophies: JarTrophyData[] };

export function CategoryJarGrid({
  categories,
  receivedTrophies,
  jarShape,
}: {
  categories: CategoryData[];
  receivedTrophies: JarTrophyData[];
  jarShape: JarShapeKey;
}) {
  const t = useTranslations("categoryGrid");

  const jars: CategoryData[] = [
    { id: RECEIVED_JAR_ID, name: t("received"), trophies: receivedTrophies },
    ...categories,
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-8 justify-items-center">
        {jars.map((c) => (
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
      {categories.length === 0 && (
        <p className="text-center text-foreground-soft">{t("empty")}</p>
      )}
    </div>
  );
}
