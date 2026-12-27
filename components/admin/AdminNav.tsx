"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { KeyRound, LayoutDashboard, Trophy, Users } from "lucide-react";

// segment で判定する。usePathname は、proxy の書き換えがあるとサーバーとブラウザで値が食い違う
const TABS = [
  { href: "/", segment: null, label: "ダッシュボード", Icon: LayoutDashboard },
  { href: "/users", segment: "users", label: "ユーザー", Icon: Users },
  { href: "/trophies", segment: "trophies", label: "公開トロフィー", Icon: Trophy },
  { href: "/passkeys", segment: "passkeys", label: "パスキー", Icon: KeyRound },
];

export function AdminNav() {
  const current = useSelectedLayoutSegment();

  return (
    <nav aria-label="管理画面のメニュー" className="grid grid-cols-4 gap-2">
      {TABS.map(({ href, segment, label, Icon }) => {
        const active = segment === current;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl border-2 px-1 py-3 text-[11px] font-bold transition-colors sm:flex-row sm:gap-2 sm:text-sm ${
              active
                ? "border-accent bg-accent text-white shadow-md"
                : "border-border bg-card text-foreground-soft hover:border-accent-soft hover:text-foreground"
            }`}
          >
            <Icon size={18} aria-hidden />
            <span className="whitespace-nowrap">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
