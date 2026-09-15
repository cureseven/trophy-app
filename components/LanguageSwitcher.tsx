"use client";

import { useLocale } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

const LABELS: Record<(typeof routing.locales)[number], string> = {
  ja: "日本語",
  en: "English",
};

export function LanguageSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();

  return (
    <div className="flex items-center gap-1 text-xs">
      {routing.locales.map((l) => (
        <Link
          key={l}
          href={pathname}
          locale={l}
          className={`px-2 py-1 rounded-full transition-colors ${
            l === locale ? "bg-accent text-white font-bold" : "text-foreground-soft hover:text-foreground"
          }`}
        >
          {LABELS[l]}
        </Link>
      ))}
    </div>
  );
}
