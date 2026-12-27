"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { startRegistration } from "@simplewebauthn/browser";
import { input, primaryButton } from "@/components/admin/styles";
import { beginRegistrationAction, finishRegistrationAction } from "@/lib/actions/admin-auth";

/** fromSetupLink: URL の # 以降の登録トークンを使う。false ならログイン中の管理者として追加する */
export function PasskeyRegisterForm({ fromSetupLink }: { fromSetupLink: boolean }) {
  const [name, setName] = useState("");
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(undefined);
    const token = fromSetupLink ? window.location.hash.slice(1) : null;
    startTransition(async () => {
      const begin = await beginRegistrationAction(token);
      if (!begin.ok) {
        setError(begin.error);
        return;
      }
      let response;
      try {
        response = await startRegistration({ optionsJSON: begin.options });
      } catch (cause) {
        console.error("passkey prompt failed", cause);
        setError("登録が中止されたか、この端末には登録済みです");
        return;
      }
      const result = await finishRegistrationAction(token, name, response);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      if (fromSetupLink) {
        router.replace("/");
        return;
      }
      setName("");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="パスキーの名前（例: MacBook）"
        maxLength={40}
        required
        className={input}
      />
      <button type="submit" disabled={isPending} className={primaryButton}>
        パスキーを登録
      </button>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </form>
  );
}
