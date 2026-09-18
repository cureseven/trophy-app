import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ArrowLeft } from "lucide-react";
import { DeleteAccountForm } from "@/components/DeleteAccountForm";

export default async function DeleteAccountPage() {
  const [tCommon, tDeleteAccount] = await Promise.all([
    getTranslations("common"),
    getTranslations("deleteAccount"),
  ]);

  return (
    <main className="flex-1 w-full max-w-md mx-auto px-4 py-8">
      <Link href="/settings" className="inline-flex items-center gap-1 text-sm text-foreground-soft mb-4">
        <ArrowLeft size={16} /> {tCommon("backToSettings")}
      </Link>
      <h1 className="text-2xl font-extrabold text-foreground mb-6">{tDeleteAccount("title")}</h1>
      <DeleteAccountForm />
    </main>
  );
}
