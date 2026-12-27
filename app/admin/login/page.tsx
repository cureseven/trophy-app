import { redirect } from "next/navigation";
import { PasskeyLoginButton } from "@/components/admin/PasskeyLoginButton";
import { getAdminSession } from "@/lib/admin/session";

export default async function AdminLoginPage() {
  if (await getAdminSession()) {
    redirect("/");
  }
  return (
    <main className="flex-1 w-full max-w-sm mx-auto px-4 py-16">
      <h1 className="text-xl font-extrabold text-foreground mb-6 text-center">Trophy Jar 管理画面</h1>
      <PasskeyLoginButton />
    </main>
  );
}
