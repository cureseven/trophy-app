"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { TrophyMascot } from "@/components/TrophyMascot";
import { updateMascotAction } from "@/lib/actions/account";
import {
  MASCOT_COLORS,
  MASCOT_EXPRESSIONS,
  type MascotColorKey,
  type MascotExpressionKey,
} from "@/lib/mascot-presets";

const COLOR_KEYS = Object.keys(MASCOT_COLORS) as MascotColorKey[];
const EXPRESSION_KEYS = Object.keys(MASCOT_EXPRESSIONS) as MascotExpressionKey[];

type MascotCustomizerProps = {
  initialColor: MascotColorKey;
  initialExpression: MascotExpressionKey;
};

export function MascotCustomizer({ initialColor, initialExpression }: MascotCustomizerProps) {
  const [color, setColor] = useState(initialColor);
  const [expression, setExpression] = useState(initialExpression);
  const [savedColor, setSavedColor] = useState(initialColor);
  const [savedExpression, setSavedExpression] = useState(initialExpression);
  const [isPending, startTransition] = useTransition();
  const t = useTranslations("customize");
  const tColors = useTranslations("mascotColors");
  const tExpressions = useTranslations("mascotExpressions");

  const isDirty = color !== savedColor || expression !== savedExpression;

  function selectColor(next: MascotColorKey) {
    setColor(next);
  }

  function selectExpression(next: MascotExpressionKey) {
    setExpression(next);
  }

  function handleSave() {
    startTransition(async () => {
      await updateMascotAction(color, expression);
      setSavedColor(color);
      setSavedExpression(expression);
    });
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col items-center gap-2 bg-card rounded-3xl p-6 border border-border">
        <TrophyMascot size={80} color={color} expression={expression} />
        <p className="text-sm text-foreground-soft">{t("preview")}</p>
      </div>

      <div>
        <h2 className="text-sm font-bold text-foreground mb-3">{t("colorLabel")}</h2>
        <div className="grid grid-cols-5 gap-2">
          {COLOR_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => selectColor(key)}
              aria-pressed={color === key}
              className={`flex flex-col items-center gap-1 rounded-2xl p-2 border-2 transition-colors ${
                color === key ? "border-accent bg-card" : "border-transparent"
              }`}
            >
              <TrophyMascot size={40} color={key} expression={expression} />
              <span className="text-[10px] text-foreground-soft">{tColors(key)}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-sm font-bold text-foreground mb-3">{t("expressionLabel")}</h2>
        <div className="grid grid-cols-4 gap-2">
          {EXPRESSION_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => selectExpression(key)}
              aria-pressed={expression === key}
              className={`flex flex-col items-center gap-1 rounded-2xl p-2 border-2 transition-colors ${
                expression === key ? "border-accent bg-card" : "border-transparent"
              }`}
            >
              <TrophyMascot size={44} color={color} expression={key} />
              <span className="text-[10px] text-foreground-soft">{tExpressions(key)}</span>
            </button>
          ))}
        </div>
      </div>

      {!isDirty && <p className="text-sm text-accent-strong font-medium text-center">{t("saved")}</p>}

      <button
        type="button"
        onClick={handleSave}
        disabled={isPending || !isDirty}
        className="w-full rounded-full bg-accent hover:bg-accent-strong transition-colors text-white font-bold py-3 shadow-md disabled:opacity-60"
      >
        {isPending ? t("saving") : t("save")}
      </button>
    </div>
  );
}
