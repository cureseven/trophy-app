import Link from "next/link";
import { LogoutButton } from "@/components/admin/LogoutButton";
import { requireAdmin } from "@/lib/admin/session";

const NAV = [
  { href: "/", label: "ダッシュボード" },
  { href: "/users", label: "ユーザー" },
  { href: "/trophies", label: "公開トロフィー" },
  { href: "/passkeys", label: "パスキー" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-6">
      <header className="flex items-center justify-between gap-3 mb-6">
        <nav className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-bold text-foreground">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-accent-strong">
              {item.label}
            </Link>
          ))}
        </nav>
        <LogoutButton />
      </header>
      {children}
    </div>
  );
}
