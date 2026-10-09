import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { Link } from "@/i18n/navigation";
import { Settings, LogOut } from "lucide-react";
import { TrophyMascot } from "@/components/TrophyMascot";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { logoutAction } from "@/lib/actions/logout";
import { getMyMascotSettings } from "@/lib/actions/account";
import { getNotifications } from "@/lib/actions/notification";
import { NotificationBell } from "@/components/NotificationBell";

export async function AppHeader() {
  const [session, { mascotColor, mascotExpression }, t] = await Promise.all([
    auth(),
    getMyMascotSettings(),
    getTranslations("header"),
  ]);
  const isLoggedIn = Boolean(session?.user);
  const notifications = isLoggedIn ? await getNotifications() : null;

  return (
    <header className="w-full max-w-3xl mx-auto px-4 pt-6 flex items-center justify-between">
      <Link href="/" className="flex items-center gap-2">
        <TrophyMascot size={28} color={mascotColor} expression={mascotExpression} />
        <span className="font-extrabold text-lg text-foreground">Trophy Jar</span>
      </Link>
      <div className="flex items-center gap-4">
        {isLoggedIn ? (
          <>
            {notifications && <NotificationBell {...notifications} />}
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
          </>
        ) : (
          <>
            <LanguageSwitcher />
            <Link
              href="/login"
              className="text-sm font-bold text-foreground-soft hover:text-foreground transition-colors"
            >
              {t("login")}
            </Link>
            <Link
              href="/signup"
              className="text-sm font-bold text-white bg-accent hover:bg-accent-strong transition-colors rounded-full px-4 py-1.5"
            >
              {t("signup")}
            </Link>
          </>
        )}
      </div>
    </header>
  );
}
