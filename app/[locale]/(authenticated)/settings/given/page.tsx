import { getLocale, getTranslations } from "next-intl/server";
import { Link, redirect } from "@/i18n/navigation";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { getGivenTrophies } from "@/lib/actions/gift";
import { TrophyMascot } from "@/components/TrophyMascot";
import { toMascotColorKey, toMascotExpressionKey } from "@/lib/mascot-presets";

function formatDate(date: Date): string {
  return `${date.getUTCFullYear()}/${date.getUTCMonth() + 1}/${date.getUTCDate()}`;
}

export default async function GivenTrophiesPage() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    redirect({ href: "/login", locale: await getLocale() });
    return;
  }

  const [given, tCommon, tGiven] = await Promise.all([
    getGivenTrophies(userId),
    getTranslations("common"),
    getTranslations("given"),
  ]);

  return (
    <main className="flex-1 w-full max-w-md mx-auto px-4 py-8">
      <Link href="/settings" className="inline-flex items-center gap-1 text-sm text-foreground-soft mb-4">
        <ArrowLeft size={16} /> {tCommon("backToSettings")}
      </Link>
      <h1 className="text-2xl font-extrabold text-foreground mb-6">{tGiven("title")}</h1>

      {given.length === 0 ? (
        <p className="text-center text-foreground-soft py-16">{tGiven("empty")}</p>
      ) : (
        <ul className="space-y-3">
          {given.map((entry) => (
            <li
              key={entry.id}
              className="flex items-start gap-3 bg-card rounded-2xl p-4 border border-border"
            >
              <TrophyMascot
                size={40}
                color={toMascotColorKey(entry.mascotColor)}
                expression={toMascotExpressionKey(entry.mascotExpression)}
              />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-foreground break-words">{entry.title}</p>
                {entry.memo && (
                  <p className="text-sm text-foreground-soft mt-1 whitespace-pre-wrap break-words">
                    {entry.memo}
                  </p>
                )}
                <p className="text-xs text-foreground-soft mt-1">
                  {tGiven.rich("to", {
                    username: entry.recipientUsername,
                    link: (chunks) => (
                      <Link href={`/${entry.recipientUsername}`} className="font-bold hover:underline">
                        {chunks}
                      </Link>
                    ),
                  })}{" "}
                  ・ {formatDate(entry.achievedAt)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
