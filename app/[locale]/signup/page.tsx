import { SignupForm } from "@/components/SignupForm";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

export default function SignupPage() {
  return (
    <main className="flex-1 flex flex-col items-center justify-center p-4 gap-4">
      <LanguageSwitcher />
      <SignupForm />
    </main>
  );
}
