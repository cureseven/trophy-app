"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Trash2 } from "lucide-react";
import { deleteTrophyAction } from "@/lib/actions/trophy";

export function DeleteTrophyButton({ trophyId }: { trophyId: string }) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const t = useTranslations("trophyForm");

  function handleDelete() {
    if (!window.confirm(t("deleteConfirm"))) {
      return;
    }
    startTransition(async () => {
      await deleteTrophyAction(trophyId);
      router.push("/trophies");
      router.refresh();
    });
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isPending}
      className="w-full flex items-center justify-center gap-2 rounded-full border border-red-200 text-red-500 hover:bg-red-50 transition-colors font-bold py-3 disabled:opacity-60"
    >
      <Trash2 size={16} />
      {isPending ? t("deleting") : t("delete")}
    </button>
  );
}
