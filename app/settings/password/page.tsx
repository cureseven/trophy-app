import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PasswordChangeForm } from "@/components/PasswordChangeForm";

export default function PasswordChangePage() {
  return (
    <main className="flex-1 w-full max-w-md mx-auto px-4 py-8">
      <Link href="/settings" className="inline-flex items-center gap-1 text-sm text-foreground-soft mb-4">
        <ArrowLeft size={16} /> 設定に戻る
      </Link>
      <h1 className="text-2xl font-extrabold text-foreground mb-6">パスワード変更</h1>
      <PasswordChangeForm />
    </main>
  );
}
