"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { JarVisual } from "@/components/JarVisual";
import { updateJarShapeAction } from "@/lib/actions/account";
import { JAR_SHAPES, type JarShapeKey } from "@/lib/jar-shapes";

const SHAPE_KEYS = Object.keys(JAR_SHAPES) as JarShapeKey[];

type JarShapePickerProps = {
  initialShape: JarShapeKey;
};

export function JarShapePicker({ initialShape }: JarShapePickerProps) {
  const [shape, setShape] = useState(initialShape);
  const [savedShape, setSavedShape] = useState(initialShape);
  const [isPending, startTransition] = useTransition();
  const t = useTranslations("customize");
  const tShapes = useTranslations("jarShapes");

  const isDirty = shape !== savedShape;

  function handleSave() {
    startTransition(async () => {
      await updateJarShapeAction(shape);
      setSavedShape(shape);
    });
  }

  return (
    <div className="space-y-4">
      <h2 className="text-sm font-bold text-foreground">{t("jarShapeLabel")}</h2>
      <div className="grid grid-cols-4 gap-2">
        {SHAPE_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setShape(key)}
            aria-pressed={shape === key}
            className={`flex flex-col items-center gap-1 rounded-2xl p-2 border-2 transition-colors ${
              shape === key ? "border-accent bg-card" : "border-transparent"
            }`}
          >
            <JarVisual trophies={[]} shape={key} size="small" />
            <span className="text-[10px] text-foreground-soft text-center">{tShapes(key)}</span>
          </button>
        ))}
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
