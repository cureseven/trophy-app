import { Sparkles, Trophy, Users } from "lucide-react";
import { PageHeader } from "@/components/admin/PageHeader";
import { card, iconCircle } from "@/components/admin/styles";
import { formatDateTime } from "@/lib/admin/format";
import { logStyle } from "@/lib/admin/log-labels";
import { getAdminStats } from "@/lib/admin/queries";

export default async function AdminDashboardPage() {
  const stats = await getAdminStats();
  const items = [
    { label: "ユーザー", Icon: Users, value: stats.users, note: `7日 +${stats.usersWeek} / 30日 +${stats.usersMonth}` },
    {
      label: "トロフィー",
      Icon: Trophy,
      value: stats.trophies,
      note: `公開 ${stats.publicTrophies} / 非公開 ${stats.trophies - stats.publicTrophies}`,
    },
    { label: "新しいトロフィー(7日)", Icon: Sparkles, value: stats.trophiesWeek, note: `30日 ${stats.trophiesMonth}` },
  ];

  return (
    <main>
      <PageHeader title="ダッシュボード" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {items.map(({ label, Icon, value, note }) => (
          <div key={label} className={`${card} flex flex-col gap-2 last:col-span-2 sm:last:col-span-1`}>
            <div className="flex items-center gap-2">
              <span className={`${iconCircle} size-9`}>
                <Icon size={18} aria-hidden />
              </span>
              <p className="text-xs font-bold text-foreground-soft">{label}</p>
            </div>
            <p className="text-4xl font-extrabold text-foreground">{value}</p>
            <p className="rounded-lg bg-background px-2.5 py-1 text-xs text-foreground-soft">{note}</p>
          </div>
        ))}
      </div>

      <div className="mt-8">
        <PageHeader title="操作の記録" />
        {stats.logs.length === 0 ? (
          <p className={`${card} text-sm text-foreground-soft`}>まだありません</p>
        ) : (
          <ul className={`${card} divide-y divide-border py-1`}>
            {stats.logs.map((log) => {
              const style = logStyle(log.action);
              return (
                <li key={log.id} className="flex flex-wrap items-center gap-x-2 gap-y-1 py-2.5 text-xs">
                  <span className={`rounded-full px-2.5 py-0.5 font-bold ${style.className}`}>{style.label}</span>
                  <span className="min-w-0 flex-1 break-words text-foreground">{log.target}</span>
                  <span className="text-foreground-soft">{formatDateTime(log.createdAt)}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </main>
  );
}
