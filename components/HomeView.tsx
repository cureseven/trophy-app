"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { JarVisual } from "@/components/JarVisual";
import { CategoryJarGrid } from "@/components/CategoryJarGrid";
import type { MascotColorKey, MascotExpressionKey } from "@/lib/mascot-presets";

type CategoryData = { id: string; name: string; count: number };

type HomeViewProps = {
  username: string;
  totalCount: number;
  categories: CategoryData[];
  followerCount: number;
  followingCount: number;
  mascotColor: MascotColorKey;
  mascotExpression: MascotExpressionKey;
};

export function HomeView({
  username,
  totalCount,
  categories,
  followerCount,
  followingCount,
  mascotColor,
  mascotExpression,
}: HomeViewProps) {
  const [view, setView] = useState<"all" | "category">("all");

  return (
    <div className="flex flex-col items-center w-full max-w-2xl mx-auto px-4 pb-24 pt-8 gap-8">
      <div className="w-full">
        <h1 className="text-xl font-extrabold text-foreground">{username} のトロフィー</h1>
        <div className="flex gap-4 text-sm text-foreground-soft mt-1">
          <Link href="/settings/followers" className="hover:text-foreground transition-colors">
            <span className="font-bold text-foreground">{followerCount}</span> フォロワー
          </Link>
          <Link href="/settings/following" className="hover:text-foreground transition-colors">
            <span className="font-bold text-foreground">{followingCount}</span> フォロー中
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
          全体
        </button>
        <button
          type="button"
          onClick={() => setView("category")}
          className={`px-5 py-2 rounded-full text-sm font-bold transition-colors ${
            view === "category" ? "bg-accent text-white" : "text-foreground-soft"
          }`}
        >
          カテゴリ別
        </button>
      </div>

      {view === "all" ? (
        <Link href="/trophies" className="flex flex-col items-center gap-3 group">
          <div className="transition-transform group-hover:scale-105">
            <JarVisual
              count={totalCount}
              size="large"
              mascotColor={mascotColor}
              mascotExpression={mascotExpression}
            />
          </div>
          <p className="text-3xl font-extrabold text-foreground">
            {totalCount}
            <span className="text-base font-bold text-foreground-soft ml-1">個</span>
          </p>
          <p className="text-sm text-foreground-soft">タップして一覧を見る</p>
        </Link>
      ) : (
        <div className="w-full">
          <CategoryJarGrid
            categories={categories}
            mascotColor={mascotColor}
            mascotExpression={mascotExpression}
          />
        </div>
      )}

      <Link
        href="/trophies/new"
        className="fixed bottom-8 right-8 bg-accent hover:bg-accent-strong transition-colors text-white rounded-full p-4 shadow-lg"
        aria-label="トロフィーを追加"
      >
        <Plus size={28} />
      </Link>
    </div>
  );
}
