"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { deleteAccountAction, type DeleteAccountFormState } from "@/lib/actions/account";
import { submitOnEnter } from "@/lib/submit-on-enter";

const initialState: DeleteAccountFormState = {};

export function DeleteAccountForm() {
  const [state, formAction, isPending] = useActionState(deleteAccountAction, initialState);
  const t = useTranslations("deleteAccount");

  return (
    <form action={formAction} className="space-y-4 bg-card rounded-3xl p-6 shadow-sm border border-border">
      <p className="text-sm text-red-500 bg-red-500/10 rounded-xl px-4 py-3">{t("warning")}</p>

      <div>
        <label className="block text-sm font-bold text-foreground mb-1" htmlFor="password">
          {t("passwordLabel")}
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
        className="w-full rounded-full bg-red-600 hover:bg-red-700 transition-colors text-white font-bold py-3 shadow-md disabled:opacity-60"
      >
        {isPending ? t("submitting") : t("submit")}
      </button>
    </form>
  );
}
