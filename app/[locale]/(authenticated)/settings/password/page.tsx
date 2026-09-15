import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ArrowLeft } from "lucide-react";
import { PasswordChangeForm } from "@/components/PasswordChangeForm";

export default async function PasswordChangePage() {
  const [tCommon, tPassword] = await Promise.all([
    getTranslations("common"),
    getTranslations("password"),
  ]);

  return (
    <main className="flex-1 w-full max-w-md mx-auto px-4 py-8">
      <Link href="/settings" className="inline-flex items-center gap-1 text-sm text-foreground-soft mb-4">
        <ArrowLeft size={16} /> {tCommon("backToSettings")}
      </Link>
      <h1 className="text-2xl font-extrabold text-foreground mb-6">{tPassword("title")}</h1>
      <PasswordChangeForm />
    </main>
  );
}
