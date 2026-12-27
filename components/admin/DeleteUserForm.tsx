"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { dangerButton, input } from "@/components/admin/styles";
import { deleteUserAction, type AdminActionState } from "@/lib/actions/admin";

const initialState: AdminActionState = {};

export function DeleteUserForm({ userId, username }: { userId: string; username: string }) {
  const [state, action, isPending] = useActionState(deleteUserAction, initialState);
  const [confirmation, setConfirmation] = useState("");
  const router = useRouter();

  useEffect(() => {
    if (state.done) {
      router.replace("/users");
    }
  }, [state.done, router]);

  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="userId" value={userId} />
      <label className="text-sm text-foreground">
        確認のため、ユーザーID <span className="font-bold">{username}</span> を入力してください
        <input
          name="confirmUsername"
          value={confirmation}
          onChange={(e) => setConfirmation(e.target.value)}
          autoComplete="off"
          autoCapitalize="none"
          className={`${input} mt-2`}
        />
      </label>
      <button type="submit" disabled={isPending || confirmation !== username} className={`${dangerButton} self-start`}>
        このアカウントを削除する
      </button>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
    </form>
  );
}
