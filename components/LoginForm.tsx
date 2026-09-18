"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { loginAction, type LoginFormState } from "@/lib/actions/login";
import { TrophyMascot } from "@/components/TrophyMascot";
import { submitOnEnter } from "@/lib/submit-on-enter";

const initialState: LoginFormState = {};

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(loginAction, initialState);
  const t = useTranslations("auth.login");

  return (
    <form
      action={formAction}
      className="space-y-4 w-full max-w-sm bg-card rounded-3xl p-8 shadow-sm border border-border"
    >
      <div className="text-center mb-2">
        <TrophyMascot size={64} className="mx-auto mb-2" />
        <h1 className="text-xl font-extrabold text-foreground">{t("title")}</h1>
      </div>

      <div>
        <label className="block text-sm font-bold text-foreground mb-1" htmlFor="identifier">
          {t("identifier")}
        </label>
        <input
          id="identifier"
          name="identifier"
          type="text"
          autoComplete="username"
          required
          onKeyDown={submitOnEnter}
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      <div>
        <label className="block text-sm font-bold text-foreground mb-1" htmlFor="password">
          {t("password")}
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
        {isPending ? t("submitting") : t("submit")}
      </button>

      <p className="text-center text-sm text-foreground-soft">
        {t("noAccount")}{" "}
        <Link href="/signup" className="text-accent-strong font-bold">
          {t("signupLink")}
        </Link>
      </p>
    </form>
  );
}
