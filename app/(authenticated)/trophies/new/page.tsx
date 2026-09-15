import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getCategoriesWithCounts } from "@/lib/actions/trophy";
import { getMyMascotSettings } from "@/lib/actions/account";
import { TrophyForm } from "@/components/TrophyForm";

export default async function NewTrophyPage() {
  const [categories, mascotSettings] = await Promise.all([
    getCategoriesWithCounts(),
    getMyMascotSettings(),
  ]);

  return (
    <main className="flex-1 w-full max-w-md mx-auto px-4 py-8">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-foreground-soft mb-4"
      >
        <ArrowLeft size={16} /> ホームに戻る
      </Link>
      <h1 className="text-2xl font-extrabold text-foreground mb-6">トロフィーを追加</h1>
      <TrophyForm
        categories={categories}
        mascotColor={mascotSettings.mascotColor}
        mascotExpression={mascotSettings.mascotExpression}
      />
    </main>
  );
}
