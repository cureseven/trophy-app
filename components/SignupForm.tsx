"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signUpAction, type SignUpFormState } from "@/lib/actions/auth";
import { TrophyMascot } from "@/components/TrophyMascot";

const initialState: SignUpFormState = {};

export function SignupForm() {
  const [state, formAction, isPending] = useActionState(signUpAction, initialState);
  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      router.push("/login?registered=1");
    }
  }, [state.success, router]);

  return (
    <form
      action={formAction}
      className="space-y-4 w-full max-w-sm bg-card rounded-3xl p-8 shadow-sm border border-border"
    >
      <div className="text-center mb-2">
        <TrophyMascot size={64} className="mx-auto mb-2" />
        <h1 className="text-xl font-extrabold text-foreground">はじめまして</h1>
        <p className="text-sm text-foreground-soft">アカウントを作成しましょう</p>
      </div>

      <div>
        <label className="block text-sm font-bold text-foreground mb-1" htmlFor="username">
          ユーザー名
        </label>
        <input
          id="username"
          name="username"
          required
          maxLength={30}
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
        />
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
          minLength={8}
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
        />
        <p className="text-xs text-foreground-soft mt-1">8文字以上</p>
      </div>

      {state.error && <p className="text-sm text-red-500 font-medium">{state.error}</p>}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-full bg-accent hover:bg-accent-strong transition-colors text-white font-bold py-3 shadow-md disabled:opacity-60"
      >
        {isPending ? "登録中..." : "登録する"}
      </button>

      <p className="text-center text-sm text-foreground-soft">
        すでにアカウントをお持ちですか？{" "}
        <Link href="/login" className="text-accent-strong font-bold">
          ログイン
        </Link>
      </p>
    </form>
  );
}
