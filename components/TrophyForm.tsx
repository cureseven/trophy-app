"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createTrophyAction, type CreateTrophyFormState } from "@/lib/actions/trophy";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";

type Category = { id: string; name: string };

const initialState: CreateTrophyFormState = {};

function todayString(): string {
  const d = new Date();
  const offset = d.getTimezoneOffset();
  const local = new Date(d.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}

export function TrophyForm({ categories }: { categories: Category[] }) {
  const [state, formAction, isPending] = useActionState(createTrophyAction, initialState);
  const [showCelebration, setShowCelebration] = useState(false);
  const [titleLength, setTitleLength] = useState(0);
  const [memoLength, setMemoLength] = useState(0);
  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      setShowCelebration(true);
    }
  }, [state.success]);

  if (showCelebration) {
    return (
      <CelebrationOverlay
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
      <div>
        <label className="block text-sm font-bold text-foreground mb-1" htmlFor="title">
          達成したこと
        </label>
        <input
          id="title"
          name="title"
          maxLength={40}
          required
          onChange={(e) => setTitleLength(e.target.value.length)}
          placeholder="例: 5km完走した！"
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
        />
        <p className="text-xs text-foreground-soft text-right mt-1">{titleLength}/40</p>
      </div>

      <div>
        <label className="block text-sm font-bold text-foreground mb-1" htmlFor="memo">
          メモ（任意）
        </label>
        <textarea
          id="memo"
          name="memo"
          maxLength={200}
          rows={3}
          onChange={(e) => setMemoLength(e.target.value.length)}
          placeholder="詳しく振り返っておこう"
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-accent resize-none"
        />
        <p className="text-xs text-foreground-soft text-right mt-1">{memoLength}/200</p>
      </div>

      <div>
        <label className="block text-sm font-bold text-foreground mb-1" htmlFor="achievedAt">
          達成日
        </label>
        <input
          id="achievedAt"
          name="achievedAt"
          type="date"
          defaultValue={todayString()}
          required
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      <div>
        <label className="block text-sm font-bold text-foreground mb-1" htmlFor="categoryId">
          カテゴリ（任意）
        </label>
        <select
          id="categoryId"
          name="categoryId"
          defaultValue=""
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
        >
          <option value="">選択しない</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          name="newCategoryName"
          maxLength={20}
          placeholder="新しいカテゴリを作る場合はここに入力"
          className="mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      {state.error && <p className="text-sm text-red-500 font-medium">{state.error}</p>}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-full bg-accent hover:bg-accent-strong transition-colors text-white font-bold py-3 shadow-md disabled:opacity-60"
      >
        {isPending ? "登録中..." : "トロフィーを登録する"}
      </button>
    </form>
  );
}
