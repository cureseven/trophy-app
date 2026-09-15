import Link from "next/link";
import { JarVisual } from "@/components/JarVisual";
import type { MascotColorKey, MascotExpressionKey } from "@/lib/mascot-presets";

type CategoryData = { id: string; name: string; count: number };

type CategoryJarGridProps = {
  categories: CategoryData[];
  mascotColor: MascotColorKey;
  mascotExpression: MascotExpressionKey;
};

export function CategoryJarGrid({ categories, mascotColor, mascotExpression }: CategoryJarGridProps) {
  if (categories.length === 0) {
    return (
      <p className="text-center text-foreground-soft py-10">
        まだカテゴリがありません。トロフィーを登録するときに作ってみましょう。
      </p>
    );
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
            <JarVisual
              count={c.count}
              size="small"
              mascotColor={mascotColor}
              mascotExpression={mascotExpression}
            />
          </div>
          <p className="font-bold text-sm text-foreground">{c.name}</p>
          <p className="text-xs text-foreground-soft">{c.count}個</p>
        </Link>
      ))}
    </div>
  );
}
