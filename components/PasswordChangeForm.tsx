"use client";

import { useActionState } from "react";
import { changePasswordAction, type ChangePasswordFormState } from "@/lib/actions/account";
import { submitOnEnter } from "@/lib/submit-on-enter";

const initialState: ChangePasswordFormState = {};

export function PasswordChangeForm() {
  const [state, formAction, isPending] = useActionState(changePasswordAction, initialState);

  return (
    <form
      key={state.success ? "done" : "form"}
      action={formAction}
      className="space-y-4 bg-card rounded-3xl p-6 shadow-sm border border-border"
    >
      <div>
        <label className="block text-sm font-bold text-foreground mb-1" htmlFor="currentPassword">
          現在のパスワード
        </label>
        <input
          id="currentPassword"
          name="currentPassword"
          type="password"
          required
          onKeyDown={submitOnEnter}
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      <div>
        <label className="block text-sm font-bold text-foreground mb-1" htmlFor="newPassword">
          新しいパスワード
        </label>
        <input
          id="newPassword"
          name="newPassword"
          type="password"
          required
          minLength={8}
          onKeyDown={submitOnEnter}
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      <div>
        <label className="block text-sm font-bold text-foreground mb-1" htmlFor="newPasswordConfirm">
          新しいパスワード(確認)
        </label>
        <input
          id="newPasswordConfirm"
          name="newPasswordConfirm"
          type="password"
          required
          minLength={8}
          onKeyDown={submitOnEnter}
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      {state.error && <p className="text-sm text-red-500 font-medium">{state.error}</p>}
      {state.success && <p className="text-sm text-accent-strong font-medium">パスワードを変更しました</p>}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-full bg-accent hover:bg-accent-strong transition-colors text-white font-bold py-3 shadow-md disabled:opacity-60"
      >
        {isPending ? "変更中..." : "パスワードを変更する"}
      </button>
    </form>
  );
}
