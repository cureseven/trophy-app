import Link from "next/link";
import { Settings, LogOut } from "lucide-react";
import { TrophyMascot } from "@/components/TrophyMascot";
import { logoutAction } from "@/lib/actions/logout";
import { getMyMascotSettings } from "@/lib/actions/account";

export async function AppHeader() {
  const { mascotColor, mascotExpression } = await getMyMascotSettings();

  return (
    <header className="w-full max-w-3xl mx-auto px-4 pt-6 flex items-center justify-between">
      <Link href="/" className="flex items-center gap-2">
        <TrophyMascot size={28} color={mascotColor} expression={mascotExpression} />
        <span className="font-extrabold text-lg text-foreground">Trophy Jar</span>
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
  );
}
