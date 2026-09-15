"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, LogOut, Settings } from "lucide-react";
import { JarVisual } from "@/components/JarVisual";
import { CategoryJarGrid } from "@/components/CategoryJarGrid";
import { logoutAction } from "@/lib/actions/logout";

type CategoryData = { id: string; name: string; count: number };

type HomeViewProps = {
  username: string;
  totalCount: number;
  categories: CategoryData[];
};

export function HomeView({ username, totalCount, categories }: HomeViewProps) {
  const [view, setView] = useState<"all" | "category">("all");

  return (
    <div className="flex flex-col items-center w-full max-w-2xl mx-auto px-4 pb-24 pt-8 gap-8">
      <header className="w-full flex items-center justify-between">
        <Link href={`/${username}`} className="font-bold text-lg text-foreground hover:text-accent-strong">
          {username}
        </Link>
        <div className="flex items-center gap-4">
          <Link
            href="/settings"
            className="text-foreground-soft hover:text-foreground transition-colors"
            aria-label="アカウント設定"
          >
            <Settings size={20} />
          </Link>
          <form action={logoutAction}>
            <button
              type="submit"
              className="flex items-center gap-1 text-sm text-foreground-soft hover:text-foreground transition-colors"
            >
              <LogOut size={16} />
              ログアウト
            </button>
          </form>
        </div>
      </header>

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
            <JarVisual count={totalCount} size="large" />
          </div>
          <p className="text-3xl font-extrabold text-foreground">
            {totalCount}
            <span className="text-base font-bold text-foreground-soft ml-1">個</span>
          </p>
          <p className="text-sm text-foreground-soft">タップして一覧を見る</p>
        </Link>
      ) : (
        <div className="w-full">
          <CategoryJarGrid categories={categories} />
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
