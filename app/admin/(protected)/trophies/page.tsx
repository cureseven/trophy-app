import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { PageHeader } from "@/components/admin/PageHeader";
import { Pagination } from "@/components/admin/Pagination";
import { card, dangerButton, plainButton } from "@/components/admin/styles";
import { hideTrophyAction, unhideTrophyAction } from "@/lib/actions/admin";
import { formatDateTime, parsePage } from "@/lib/admin/format";
import { ADMIN_PAGE_SIZE, getAdminTrophies, type AdminTrophyFilter } from "@/lib/admin/queries";

const FILTERS: { filter: AdminTrophyFilter; href: string; label: string }[] = [
  { filter: "public", href: "/trophies", label: "公開中" },
  { filter: "hidden", href: "/trophies?filter=hidden", label: "非公開にしたもの" },
];

export default async function AdminTrophiesPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string; page?: string }>;
}) {
  const params = await searchParams;
  const filter: AdminTrophyFilter = params.filter === "hidden" ? "hidden" : "public";
  const page = parsePage(params.page);
  const { total, trophies } = await getAdminTrophies(filter, page);

  return (
    <main>
      <PageHeader title="公開トロフィー" count={`${total} 件`} />
      <div className="mb-3 inline-flex rounded-full border border-border bg-card p-1">
        {FILTERS.map((item) => (
          <Link
            key={item.filter}
            href={item.href}
            aria-current={item.filter === filter ? "page" : undefined}
            className={`rounded-full px-4 py-1.5 text-xs font-bold ${
              item.filter === filter ? "bg-foreground text-background" : "text-foreground-soft"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>
      {trophies.length === 0 && <p className={`${card} text-sm text-foreground-soft`}>ありません</p>}
      <ul className="space-y-2">
        {trophies.map((trophy) => (
          <li key={trophy.id} className={card}>
            <p className="font-bold text-foreground text-sm break-words">{trophy.title}</p>
            {trophy.memo && (
              <p className="mt-1 text-sm text-foreground-soft break-words whitespace-pre-wrap">{trophy.memo}</p>
            )}
            <div className="mt-3 flex items-center justify-between gap-3 border-t border-border pt-3">
              <div className="min-w-0 text-xs text-foreground-soft">
                <Link href={`/users/${trophy.user.id}`} className="font-bold text-foreground underline break-all">
                  {trophy.user.username}
                </Link>
                <p className="whitespace-nowrap">{formatDateTime(trophy.createdAt)}</p>
              </div>
              <form action={filter === "public" ? hideTrophyAction : unhideTrophyAction} className="shrink-0">
                <input type="hidden" name="trophyId" value={trophy.id} />
                {filter === "public" ? (
                  <ConfirmButton message={`「${trophy.title}」を非公開にしますか？`} className={dangerButton}>
                    <EyeOff size={14} aria-hidden />
                    非公開にする
                  </ConfirmButton>
                ) : (
                  <button type="submit" className={plainButton}>
                    <Eye size={14} aria-hidden />
                    制限を解除
                  </button>
                )}
              </form>
            </div>
          </li>
        ))}
      </ul>
      <Pagination
        page={page}
        total={total}
        pageSize={ADMIN_PAGE_SIZE}
        params={filter === "hidden" ? { filter } : {}}
      />
    </main>
  );
}
