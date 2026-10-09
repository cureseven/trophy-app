"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { saveTrophyAction, type SaveTrophyFormState } from "@/lib/actions/trophy";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import { TrophyMascot } from "@/components/TrophyMascot";
import type { MascotColorKey, MascotExpressionKey } from "@/lib/mascot-presets";

type Category = { id: string; name: string };

type TrophyEditData = {
  id: string;
  title: string;
  memo: string | null;
  achievedAt: Date;
  categoryId: string | null;
  givenByUsername?: string | null;
};

const initialState: SaveTrophyFormState = {};

function todayString(): string {
  const d = new Date();
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}

function dateToInputValue(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function TrophyForm({
  categories,
  trophy,
  mascotColor,
  mascotExpression,
}: {
  categories: Category[];
  trophy?: TrophyEditData;
  mascotColor: MascotColorKey;
  mascotExpression: MascotExpressionKey;
}) {
  const [state, formAction, isPending] = useActionState(saveTrophyAction, initialState);
  const [titleLength, setTitleLength] = useState(trophy?.title.length ?? 0);
  const [memoLength, setMemoLength] = useState(trophy?.memo?.length ?? 0);
  const router = useRouter();
  const t = useTranslations("trophyForm");

  if (state.success) {
    return (
      <CelebrationOverlay
        mascotColor={mascotColor}
        mascotExpression={mascotExpression}
        onDone={() => {
          router.push("/");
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
      {trophy && <input type="hidden" name="id" value={trophy.id} />}

      {trophy && (
        <div className="flex justify-center">
          <TrophyMascot size={80} color={mascotColor} expression={mascotExpression} />
        </div>
      )}

      {trophy?.givenByUsername && (
        <p className="text-sm text-accent-strong bg-accent-soft/30 rounded-lg px-3 py-2">
          {t.rich("givenBy", {
            username: trophy.givenByUsername,
            link: (chunks) => (
              <Link href={`/${trophy.givenByUsername}`} className="font-bold hover:underline">
                {chunks}
              </Link>
            ),
          })}
        </p>
      )}

      <div>
        <label className="block text-sm font-bold text-foreground mb-1" htmlFor="title">
          {t("achieved")}
        </label>
        <input
          id="title"
          name="title"
          maxLength={40}
          required
          readOnly={Boolean(trophy?.givenByUsername)}
          defaultValue={trophy?.title}
          onChange={(e) => setTitleLength(e.target.value.length)}
          placeholder={t("achievedPlaceholder")}
          className={`w-full rounded-xl border border-border px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-accent ${
            trophy?.givenByUsername ? "bg-border/40 cursor-not-allowed" : "bg-background"
          }`}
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
          defaultValue={trophy?.memo ?? ""}
          onChange={(e) => setMemoLength(e.target.value.length)}
          placeholder={t("memoPlaceholder")}
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-accent resize-none"
        />
        <p className="text-xs text-foreground-soft text-right mt-1">{memoLength}/200</p>
      </div>

      <div>
        <label className="block text-sm font-bold text-foreground mb-1" htmlFor="achievedAt">
          {t("achievedAt")}
        </label>
        <input
          id="achievedAt"
          name="achievedAt"
          type="date"
          defaultValue={trophy ? dateToInputValue(trophy.achievedAt) : todayString()}
          required
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      <div>
        <label className="block text-sm font-bold text-foreground mb-1" htmlFor="categoryId">
          {t("category")}
        </label>
        <select
          id="categoryId"
          name="categoryId"
          defaultValue={trophy?.categoryId ?? ""}
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
        >
          <option value="">{t("selectNone")}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          name="newCategoryName"
          maxLength={20}
          placeholder={t("newCategoryPlaceholder")}
          className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      {state.error && <p className="text-sm text-red-500 font-medium">{state.error}</p>}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-full bg-accent hover:bg-accent-strong transition-colors text-white font-bold py-3 shadow-md disabled:opacity-60"
      >
        {isPending ? t("submitting") : trophy ? t("submitEdit") : t("submitNew")}
      </button>
    </form>
  );
}
