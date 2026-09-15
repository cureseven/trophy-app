"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction, type LoginFormState } from "@/lib/actions/login";
import { TrophyMascot } from "@/components/TrophyMascot";
import { submitOnEnter } from "@/lib/submit-on-enter";

const initialState: LoginFormState = {};

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);

  return (
    <form
      action={formAction}
      className="space-y-4 w-full max-w-sm bg-card rounded-3xl p-8 shadow-sm border border-border"
    >
      <div className="text-center mb-2">
        <TrophyMascot size={64} className="mx-auto mb-2" />
        <h1 className="text-xl font-extrabold text-foreground">おかえりなさい</h1>
        <p className="text-sm text-foreground-soft">ログインして続きを見よう</p>
      </div>

      <div>
        <label className="block text-sm font-bold text-foreground mb-1" htmlFor="email">
          メールアドレス
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          onKeyDown={submitOnEnter}
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      <div>
        <label className="block text-sm font-bold text-foreground mb-1" htmlFor="password">
          パスワード
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          onKeyDown={submitOnEnter}
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      {state.error && <p className="text-sm text-red-500 font-medium">{state.error}</p>}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-full bg-accent hover:bg-accent-strong transition-colors text-white font-bold py-3 shadow-md disabled:opacity-60"
      >
        {isPending ? "ログイン中..." : "ログイン"}
      </button>

      <p className="text-center text-sm text-foreground-soft">
        アカウントをお持ちでない方は{" "}
        <Link href="/signup" className="text-accent-strong font-bold">
          新規登録
        </Link>
      </p>
    </form>
  );
}
