import Link from "next/link";
import { plainButton } from "@/components/admin/styles";

type PaginationProps = { page: number; total: number; pageSize: number; params: Record<string, string> };

export function Pagination({ page, total, pageSize, params }: PaginationProps) {
  const last = Math.max(1, Math.ceil(total / pageSize));
  if (last === 1) {
    return null;
  }
  const href = (target: number) => `?${new URLSearchParams({ ...params, page: String(target) })}`;
  return (
    <div className="flex items-center justify-center gap-3 mt-4 text-sm text-foreground-soft">
      {page > 1 && (
        <Link href={href(page - 1)} className={plainButton}>
          前へ
        </Link>
      )}
      <span>
        {page} / {last}
      </span>
      {page < last && (
        <Link href={href(page + 1)} className={plainButton}>
          次へ
        </Link>
      )}
    </div>
  );
}
