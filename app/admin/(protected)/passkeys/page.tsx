import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { PasskeyRegisterForm } from "@/components/admin/PasskeyRegisterForm";
import { card, dangerButton } from "@/components/admin/styles";
import { deletePasskeyAction } from "@/lib/actions/admin";
import { formatDateTime } from "@/lib/admin/format";
import { getAdminPasskeys } from "@/lib/admin/queries";

export default async function AdminPasskeysPage() {
  const { currentId, passkeys } = await getAdminPasskeys();

  return (
    <main className="space-y-4">
      <ul className="space-y-2">
        {passkeys.map((passkey) => (
          <li key={passkey.id} className={`${card} flex items-center justify-between gap-3`}>
            <div className="min-w-0">
              <p className="font-bold text-foreground text-sm break-words">
                {passkey.name}
                {passkey.id === currentId && <span className="ml-2 text-xs text-accent-strong">ログイン中</span>}
              </p>
              <p className="text-xs text-foreground-soft">
                登録 {formatDateTime(passkey.createdAt)} ・ 最後の利用 {formatDateTime(passkey.lastUsedAt)}
              </p>
            </div>
            {passkeys.length > 1 && (
              <form action={deletePasskeyAction}>
                <input type="hidden" name="passkeyId" value={passkey.id} />
                <ConfirmButton message={`「${passkey.name}」を削除しますか？`} className={dangerButton}>
                  削除
                </ConfirmButton>
              </form>
            )}
          </li>
        ))}
      </ul>
      <div className={card}>
        <h2 className="text-sm font-bold text-foreground mb-1">パスキーを追加</h2>
        <p className="text-xs text-foreground-soft mb-3">
          別の端末やパスワード管理アプリに、予備を登録しておけます。
        </p>
        <PasskeyRegisterForm fromSetupLink={false} />
      </div>
    </main>
  );
}
