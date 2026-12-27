"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { startAuthentication } from "@simplewebauthn/browser";
import { Fingerprint } from "lucide-react";
import { primaryButton } from "@/components/admin/styles";
import { beginLoginAction, finishLoginAction } from "@/lib/actions/admin-auth";

export function PasskeyLoginButton() {
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleLogin() {
    setError(undefined);
    startTransition(async () => {
      const begin = await beginLoginAction();
      if (!begin.ok) {
        setError(begin.error);
        return;
      }
      let response;
      try {
        response = await startAuthentication({ optionsJSON: begin.options });
      } catch (cause) {
        console.error("passkey prompt failed", cause);
        setError("パスキーの操作が中止されたか、失敗しました");
        return;
      }
      const result = await finishLoginAction(response);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.replace("/");
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <button type="button" onClick={handleLogin} disabled={isPending} className={primaryButton}>
        <Fingerprint size={18} aria-hidden />
        パスキーでログイン
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
