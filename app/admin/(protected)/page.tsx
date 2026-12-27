import { card } from "@/components/admin/styles";
import { formatDateTime } from "@/lib/admin/format";
import { getAdminStats } from "@/lib/admin/queries";

export default async function AdminDashboardPage() {
  const stats = await getAdminStats();
  const items = [
    { label: "ユーザー", value: stats.users, note: `7日 +${stats.usersWeek} / 30日 +${stats.usersMonth}` },
    {
      label: "トロフィー",
      value: stats.trophies,
      note: `公開 ${stats.publicTrophies} / 非公開 ${stats.trophies - stats.publicTrophies}`,
    },
    { label: "新しいトロフィー(7日)", value: stats.trophiesWeek, note: `30日 ${stats.trophiesMonth}` },
  ];

  return (
    <main>
      <div className="grid gap-3 sm:grid-cols-3">
        {items.map((item) => (
          <div key={item.label} className={card}>
            <p className="text-xs text-foreground-soft">{item.label}</p>
            <p className="text-3xl font-extrabold text-foreground">{item.value}</p>
            <p className="text-xs text-foreground-soft">{item.note}</p>
          </div>
        ))}
      </div>

      <h2 className="text-sm font-bold text-foreground mt-8 mb-2">操作の記録</h2>
      {stats.logs.length === 0 ? (
        <p className="text-sm text-foreground-soft">まだありません</p>
      ) : (
        <ul className={`${card} text-xs text-foreground-soft space-y-1`}>
          {stats.logs.map((log) => (
            <li key={log.id} className="break-words">
              {formatDateTime(log.createdAt)} <span className="font-bold">{log.action}</span> {log.target}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
