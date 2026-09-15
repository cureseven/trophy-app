import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Settings, LogOut } from "lucide-react";
import { TrophyMascot } from "@/components/TrophyMascot";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { logoutAction } from "@/lib/actions/logout";
import { getMyMascotSettings } from "@/lib/actions/account";

export async function AppHeader() {
  const [{ mascotColor, mascotExpression }, t] = await Promise.all([
    getMyMascotSettings(),
    getTranslations("header"),
  ]);

  return (
    <header className="w-full max-w-3xl mx-auto px-4 pt-6 flex items-center justify-between">
      <Link href="/" className="flex items-center gap-2">
        <TrophyMascot size={28} color={mascotColor} expression={mascotExpression} />
        <span className="font-extrabold text-lg text-foreground">Trophy Jar</span>
      </Link>
      <div className="flex items-center gap-4">
        <LanguageSwitcher />
        <Link
          href="/settings"
          className="text-foreground-soft hover:text-foreground transition-colors"
          aria-label={t("settingsAria")}
        >
          <Settings size={20} />
        </Link>
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex items-center gap-1 text-sm text-foreground-soft hover:text-foreground transition-colors"
          >
            <LogOut size={16} />
            {t("logout")}
          </button>
        </form>
      </div>
    </header>
  );
}
