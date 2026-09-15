import { LoginForm } from "@/components/LoginForm";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

export default function LoginPage() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center p-4 gap-4">
      <LanguageSwitcher />
      <LoginForm />
    </main>
  );
}
