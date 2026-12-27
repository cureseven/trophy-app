import { AuthCard } from "@/components/admin/AuthCard";
import { PasskeyRegisterForm } from "@/components/admin/PasskeyRegisterForm";
import { requireAdminSite } from "@/lib/admin/session";

export default async function AdminSetupPage() {
  await requireAdminSite();
  return (
    <AuthCard title="パスキーの登録" description="発行された登録リンクから開いてください">
      <PasskeyRegisterForm fromSetupLink />
    </AuthCard>
  );
}
