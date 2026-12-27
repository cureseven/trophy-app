import { PasskeyRegisterForm } from "@/components/admin/PasskeyRegisterForm";
import { requireAdminSite } from "@/lib/admin/session";

export default async function AdminSetupPage() {
  await requireAdminSite();
  return (
    <main className="flex-1 w-full max-w-sm mx-auto px-4 py-16">
      <h1 className="text-xl font-extrabold text-foreground mb-2 text-center">パスキーの登録</h1>
      <p className="text-sm text-foreground-soft mb-6 text-center">発行された登録リンクから開いてください</p>
      <PasskeyRegisterForm fromSetupLink />
    </main>
  );
}
