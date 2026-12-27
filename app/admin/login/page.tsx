import { redirect } from "next/navigation";
import { AuthCard } from "@/components/admin/AuthCard";
import { PasskeyLoginButton } from "@/components/admin/PasskeyLoginButton";
import { getAdminSession } from "@/lib/admin/session";

export default async function AdminLoginPage() {
  if (await getAdminSession()) {
    redirect("/");
  }
  return (
    <AuthCard title="Trophy Jar 管理画面">
      <PasskeyLoginButton />
    </AuthCard>
  );
}
