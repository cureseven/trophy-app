import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { Link, redirect } from "@/i18n/navigation";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { getPublicProfile } from "@/lib/actions/profile";
import { getMyMascotSettings } from "@/lib/actions/account";
import { GiveTrophyForm } from "@/components/GiveTrophyForm";

export default async function GiveTrophyPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await getPublicProfile(username);
  if (!profile) {
    notFound();
  }

  const session = await auth();
  if (session?.user?.id === profile.id) {
    redirect({ href: `/${username}`, locale: await getLocale() });
  }

  const [mascotSettings, t] = await Promise.all([getMyMascotSettings(), getTranslations("giveTrophy")]);

  return (
    <main className="flex-1 w-full max-w-md mx-auto px-4 py-8">
      <Link
        href={`/${username}`}
        className="inline-flex items-center gap-1 text-sm text-foreground-soft mb-4"
      >
        <ArrowLeft size={16} /> {t("backToProfile")}
      </Link>
      <h1 className="text-2xl font-extrabold text-foreground mb-6">{t("title", { username })}</h1>
      <GiveTrophyForm
        targetUserId={profile.id}
        targetUsername={profile.username}
        mascotColor={mascotSettings.mascotColor}
        mascotExpression={mascotSettings.mascotExpression}
      />
    </main>
  );
}
