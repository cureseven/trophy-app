import { getLocale, getTranslations } from "next-intl/server";
import { Link, redirect } from "@/i18n/navigation";
import { ChevronRight } from "lucide-react";
import { auth } from "@/auth";
import { getFollowCounts } from "@/lib/actions/follow";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

export default async function SettingsPage() {
  const session = await auth();
  const userId = session?.user?.id;
  const username = session?.user?.name;

  if (!userId || !username) {
    redirect({ href: "/login", locale: await getLocale() });
    return;
  }

  const [counts, t] = await Promise.all([getFollowCounts(userId), getTranslations("settings")]);

  return (
    <main className="flex-1 w-full max-w-2xl mx-auto px-4 py-8 pb-24 space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-foreground mb-1">{t("title")}</h1>
        <Link href={`/${username}`} className="text-sm text-accent-strong font-bold">
          {t("viewPublicProfile")}
        </Link>
      </div>

      <section className="flex gap-6">
        <Link href="/settings/followers" className="text-sm text-foreground-soft">
          <span className="font-bold text-lg text-foreground">{counts.followers}</span> {t("followers")}
        </Link>
        <Link href="/settings/following" className="text-sm text-foreground-soft">
          <span className="font-bold text-lg text-foreground">{counts.following}</span> {t("following")}
        </Link>
      </section>

      <section className="space-y-2">
        <div className="flex items-center justify-between bg-card rounded-2xl p-4 border border-border">
          <span className="font-bold text-foreground">{t("language")}</span>
          <LanguageSwitcher />
        </div>
        <Link
          href="/settings/customize"
          className="flex items-center justify-between bg-card rounded-2xl p-4 border border-border hover:bg-background transition-colors"
        >
          <span className="font-bold text-foreground">{t("customize")}</span>
          <ChevronRight size={18} className="text-foreground-soft" />
        </Link>
        <Link
          href="/settings/password"
          className="flex items-center justify-between bg-card rounded-2xl p-4 border border-border hover:bg-background transition-colors"
        >
          <span className="font-bold text-foreground">{t("changePassword")}</span>
          <ChevronRight size={18} className="text-foreground-soft" />
        </Link>
        <Link
          href="/settings/delete-account"
          className="flex items-center justify-between bg-card rounded-2xl p-4 border border-border hover:bg-background transition-colors"
        >
          <span className="font-bold text-red-500">{t("deleteAccount")}</span>
          <ChevronRight size={18} className="text-foreground-soft" />
        </Link>
      </section>
    </main>
  );
}
