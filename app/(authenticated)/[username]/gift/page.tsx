import { notFound, redirect } from "next/navigation";
import Link from "next/link";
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
    redirect(`/${username}`);
  }

  const mascotSettings = await getMyMascotSettings();

  return (
    <main className="flex-1 w-full max-w-md mx-auto px-4 py-8">
      <Link
        href={`/${username}`}
        className="inline-flex items-center gap-1 text-sm text-foreground-soft mb-4"
      >
        <ArrowLeft size={16} /> プロフィールに戻る
      </Link>
      <h1 className="text-2xl font-extrabold text-foreground mb-6">{username} にトロフィーをあげる</h1>
      <GiveTrophyForm
        targetUserId={profile.id}
        targetUsername={profile.username}
        mascotColor={mascotSettings.mascotColor}
        mascotExpression={mascotSettings.mascotExpression}
      />
    </main>
  );
}
