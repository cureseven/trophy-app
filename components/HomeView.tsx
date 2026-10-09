"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Plus } from "lucide-react";
import { JarVisual, type JarTrophyData } from "@/components/JarVisual";
import { CategoryJarGrid } from "@/components/CategoryJarGrid";
import type { JarShapeKey } from "@/lib/jar-shapes";

type CategoryData = { id: string; name: string; trophies: JarTrophyData[] };

type HomeViewProps = {
  username: string;
  trophies: JarTrophyData[];
  categories: CategoryData[];
  receivedTrophies: JarTrophyData[];
  followerCount: number;
  followingCount: number;
  givenCount: number;
  jarShape: JarShapeKey;
};

export function HomeView({
  username,
  trophies,
  categories,
  receivedTrophies,
  followerCount,
  followingCount,
  givenCount,
  jarShape,
}: HomeViewProps) {
  const [view, setView] = useState<"all" | "category">("all");
  const t = useTranslations("home");

  return (
    <div className="flex flex-col items-center w-full max-w-2xl mx-auto px-4 pb-24 pt-8 gap-8">
      <div className="w-full">
        <h1 className="text-xl font-extrabold text-foreground">{t("title", { username })}</h1>
        <div className="flex gap-4 text-sm text-foreground-soft mt-1">
          <Link href="/settings/followers" className="hover:text-foreground transition-colors">
            <span className="font-bold text-foreground">{followerCount}</span> {t("followers")}
          </Link>
          <Link href="/settings/following" className="hover:text-foreground transition-colors">
            <span className="font-bold text-foreground">{followingCount}</span> {t("following")}
          </Link>
          <Link href="/settings/given" className="hover:text-foreground transition-colors">
            <span className="font-bold text-foreground">{givenCount}</span> {t("given")}
          </Link>
        </div>
      </div>

      <div className="flex bg-card rounded-full p-1 shadow-sm border border-border">
        <button
          type="button"
          onClick={() => setView("all")}
          className={`px-5 py-2 rounded-full text-sm font-bold transition-colors ${
            view === "all" ? "bg-accent text-white" : "text-foreground-soft"
          }`}
        >
          {t("viewAll")}
        </button>
        <button
          type="button"
          onClick={() => setView("category")}
          className={`px-5 py-2 rounded-full text-sm font-bold transition-colors ${
            view === "category" ? "bg-accent text-white" : "text-foreground-soft"
          }`}
        >
          {t("viewCategory")}
        </button>
      </div>

      {view === "all" ? (
        <Link href="/trophies" className="flex flex-col items-center gap-3 group">
          <div className="transition-transform group-hover:scale-105">
            <JarVisual trophies={trophies} shape={jarShape} size="large" />
          </div>
          <p className="text-3xl font-extrabold text-foreground">{t("count", { count: trophies.length })}</p>
          <p className="text-sm text-foreground-soft">{t("tapToViewList")}</p>
        </Link>
      ) : (
        <div className="w-full">
          <CategoryJarGrid categories={categories} receivedTrophies={receivedTrophies} jarShape={jarShape} />
        </div>
      )}

      <Link
        href="/trophies/new"
        className="fixed bottom-8 right-8 bg-accent hover:bg-accent-strong transition-colors text-white rounded-full p-4 shadow-lg"
        aria-label={t("addAria")}
      >
        <Plus size={28} />
      </Link>
    </div>
  );
}
