import { Fingerprint } from "lucide-react";
import { card, iconCircle } from "@/components/admin/styles";

/** ログイン前の画面の枠 */
export function AuthCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10">
      <div className={`${card} w-full max-w-sm px-6 py-8 text-center`}>
        <span className={`${iconCircle} mx-auto mb-4 size-16`}>
          <Fingerprint size={32} aria-hidden />
        </span>
        <h1 className="text-xl font-extrabold text-foreground">{title}</h1>
        {description && <p className="mt-2 text-sm text-foreground-soft">{description}</p>}
        <div className="mt-6">{children}</div>
      </div>
    </main>
  );
}
