import { KeyRound, Trash2 } from "lucide-react";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { PageHeader } from "@/components/admin/PageHeader";
import { PasskeyRegisterForm } from "@/components/admin/PasskeyRegisterForm";
import { card, dangerButton, iconCircle } from "@/components/admin/styles";
import { deletePasskeyAction } from "@/lib/actions/admin";
import { formatDateTime } from "@/lib/admin/format";
import { getAdminPasskeys } from "@/lib/admin/queries";

export default async function AdminPasskeysPage() {
  const { currentId, passkeys } = await getAdminPasskeys();

  return (
    <main>
      <PageHeader title="パスキー" count={`${passkeys.length} 個`} />
      <ul className="space-y-2">
        {passkeys.map((passkey) => (
          <li key={passkey.id} className={`${card} flex items-center gap-3`}>
            <span className={`${iconCircle} size-10`}>
              <KeyRound size={18} aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-bold text-foreground text-sm break-words">
                {passkey.name}
                {passkey.id === currentId && (
                  <span className="ml-2 rounded-full bg-background-alt px-2 py-0.5 text-[10px] text-accent-strong">
                    ログイン中
                  </span>
                )}
              </p>
              <p className="text-xs text-foreground-soft">登録 {formatDateTime(passkey.createdAt)}</p>
              <p className="text-xs text-foreground-soft">最後の利用 {formatDateTime(passkey.lastUsedAt)}</p>
            </div>
            {passkeys.length > 1 && (
              <form action={deletePasskeyAction}>
                <input type="hidden" name="passkeyId" value={passkey.id} />
                <ConfirmButton message={`「${passkey.name}」を削除しますか？`} className={dangerButton}>
                  <Trash2 size={14} aria-hidden />
                  削除
                </ConfirmButton>
              </form>
            )}
          </li>
        ))}
      </ul>
      <div className="mt-4 rounded-2xl border-2 border-dashed border-accent-soft bg-card p-4">
        <h2 className="text-sm font-bold text-foreground mb-1">パスキーを追加</h2>
        <p className="text-xs text-foreground-soft mb-3">
          別の端末やパスワード管理アプリに、予備を登録しておけます。
        </p>
        <PasskeyRegisterForm fromSetupLink={false} />
      </div>
    </main>
  );
}
