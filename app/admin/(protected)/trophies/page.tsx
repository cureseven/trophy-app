import Link from "next/link";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Pagination } from "@/components/admin/Pagination";
import { card, dangerButton, plainButton } from "@/components/admin/styles";
import { hideTrophyAction, unhideTrophyAction } from "@/lib/actions/admin";
import { formatDateTime, parsePage } from "@/lib/admin/format";
import { ADMIN_PAGE_SIZE, getAdminTrophies, type AdminTrophyFilter } from "@/lib/admin/queries";

const TABS: { filter: AdminTrophyFilter; href: string; label: string }[] = [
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
      <div className="flex gap-4 mb-3 text-sm font-bold">
        {TABS.map((tab) => (
          <Link
            key={tab.filter}
            href={tab.href}
            className={tab.filter === filter ? "text-accent-strong underline" : "text-foreground-soft"}
          >
            {tab.label}
          </Link>
        ))}
      </div>
      <p className="text-xs text-foreground-soft mb-2">{total} 件</p>
      <ul className="space-y-2">
        {trophies.map((trophy) => (
          <li key={trophy.id} className={`${card} flex items-start justify-between gap-3`}>
            <div className="min-w-0">
              <p className="font-bold text-foreground text-sm break-words">{trophy.title}</p>
              {trophy.memo && (
                <p className="text-sm text-foreground-soft break-words whitespace-pre-wrap">{trophy.memo}</p>
              )}
              <p className="text-xs text-foreground-soft mt-1">
                <Link href={`/users/${trophy.user.id}`} className="underline">
                  {trophy.user.username}
                </Link>{" "}
                ・ {formatDateTime(trophy.createdAt)}
              </p>
            </div>
            <form action={filter === "public" ? hideTrophyAction : unhideTrophyAction} className="shrink-0">
              <input type="hidden" name="trophyId" value={trophy.id} />
              {filter === "public" ? (
                <ConfirmButton message={`「${trophy.title}」を非公開にしますか？`} className={dangerButton}>
                  非公開にする
                </ConfirmButton>
              ) : (
                <button type="submit" className={plainButton}>
                  制限を解除
                </button>
              )}
            </form>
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
