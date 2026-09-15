"use client";

import { useState, useTransition } from "react";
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
  const [, startTransition] = useTransition();

  function updateColor(next: MascotColorKey) {
    setColor(next);
    startTransition(async () => {
      await updateMascotAction(next, expression);
    });
  }

  function updateExpression(next: MascotExpressionKey) {
    setExpression(next);
    startTransition(async () => {
      await updateMascotAction(color, next);
    });
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col items-center gap-2 bg-card rounded-3xl p-6 border border-border">
        <TrophyMascot size={80} color={color} expression={expression} />
        <p className="text-sm text-foreground-soft">プレビュー</p>
      </div>

      <div>
        <h2 className="text-sm font-bold text-foreground mb-3">色</h2>
        <div className="grid grid-cols-5 gap-2">
          {COLOR_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => updateColor(key)}
              aria-pressed={color === key}
              className={`flex flex-col items-center gap-1 rounded-2xl p-2 border-2 transition-colors ${
                color === key ? "border-accent bg-card" : "border-transparent"
              }`}
            >
              <TrophyMascot size={40} color={key} expression={expression} />
              <span className="text-[10px] text-foreground-soft">{MASCOT_COLORS[key].label}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-sm font-bold text-foreground mb-3">表情</h2>
        <div className="grid grid-cols-4 gap-2">
          {EXPRESSION_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => updateExpression(key)}
              aria-pressed={expression === key}
              className={`flex flex-col items-center gap-1 rounded-2xl p-2 border-2 transition-colors ${
                expression === key ? "border-accent bg-card" : "border-transparent"
              }`}
            >
              <TrophyMascot size={44} color={color} expression={key} />
              <span className="text-[10px] text-foreground-soft">{MASCOT_EXPRESSIONS[key].label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
