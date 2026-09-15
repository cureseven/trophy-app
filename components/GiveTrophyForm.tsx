"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { giveTrophyAction, type GiveTrophyFormState } from "@/lib/actions/gift";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import { submitOnEnter } from "@/lib/submit-on-enter";
import type { MascotColorKey, MascotExpressionKey } from "@/lib/mascot-presets";

const initialState: GiveTrophyFormState = {};

type GiveTrophyFormProps = {
  targetUserId: string;
  targetUsername: string;
  mascotColor: MascotColorKey;
  mascotExpression: MascotExpressionKey;
};

export function GiveTrophyForm({
  targetUserId,
  targetUsername,
  mascotColor,
  mascotExpression,
}: GiveTrophyFormProps) {
  const boundAction = giveTrophyAction.bind(null, targetUserId);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);
  const [titleLength, setTitleLength] = useState(0);
  const [memoLength, setMemoLength] = useState(0);
  const router = useRouter();
  const t = useTranslations("giveTrophy");
  const tCelebration = useTranslations("celebration");

  if (state.success) {
    return (
      <CelebrationOverlay
        message={tCelebration("giftMessage")}
        mascotColor={mascotColor}
        mascotExpression={mascotExpression}
        onDone={() => {
          router.push(`/${targetUsername}`);
          router.refresh();
        }}
      />
    );
  }

  return (
    <form
      action={formAction}
      className="space-y-5 bg-card rounded-3xl p-6 shadow-sm border border-border"
    >
      <div>
        <label className="block text-sm font-bold text-foreground mb-1" htmlFor="title">
          {t("achieved")}
        </label>
        <input
          id="title"
          name="title"
          maxLength={40}
          required
          onChange={(e) => setTitleLength(e.target.value.length)}
          onKeyDown={submitOnEnter}
          placeholder={t("achievedPlaceholder")}
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
        />
        <p className="text-xs text-foreground-soft text-right mt-1">{titleLength}/40</p>
      </div>

      <div>
        <label className="block text-sm font-bold text-foreground mb-1" htmlFor="memo">
          {t("memo")}
        </label>
        <textarea
          id="memo"
          name="memo"
          maxLength={200}
          rows={3}
          onChange={(e) => setMemoLength(e.target.value.length)}
          placeholder={t("memoPlaceholder")}
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-accent resize-none"
        />
        <p className="text-xs text-foreground-soft text-right mt-1">{memoLength}/200</p>
      </div>

      {state.error && <p className="text-sm text-red-500 font-medium">{state.error}</p>}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-full bg-accent hover:bg-accent-strong transition-colors text-white font-bold py-3 shadow-md disabled:opacity-60"
      >
        {isPending ? t("submitting") : t("submit")}
      </button>
    </form>
  );
}
