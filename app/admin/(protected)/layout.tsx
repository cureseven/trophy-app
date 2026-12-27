import Image from "next/image";
import { AdminNav } from "@/components/admin/AdminNav";
import { LogoutButton } from "@/components/admin/LogoutButton";
import { card } from "@/components/admin/styles";
import { requireAdmin } from "@/lib/admin/session";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="w-full max-w-3xl mx-auto px-4 py-5">
      <header className={`${card} flex items-center justify-between gap-3 mb-3`}>
        <div className="flex items-center gap-2.5">
          <Image src="/icon.svg" alt="" width={32} height={32} unoptimized />
          <span className="font-extrabold text-foreground">Trophy Jar</span>
          <span className="rounded-full bg-foreground px-2 py-0.5 text-[10px] font-bold tracking-widest text-background">
            ADMIN
          </span>
        </div>
        <LogoutButton />
      </header>
      <AdminNav />
      <div className="mt-6">{children}</div>
    </div>
  );
}
