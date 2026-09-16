"use client";

import { useId } from "react";
import { motion } from "framer-motion";
import { TrophyMascotGraphic } from "@/components/TrophyMascot";
import { toMascotColorKey, toMascotExpressionKey } from "@/lib/mascot-presets";
import { JAR_SHAPES, DEFAULT_JAR_SHAPE, type JarShapeKey } from "@/lib/jar-shapes";

export type JarTrophyData = {
  mascotColor: string;
  mascotExpression: string;
};

type JarVisualProps = {
  trophies: JarTrophyData[];
  shape?: JarShapeKey;
  size?: "large" | "small";
  maxVisible?: number;
};

const JAR_CAPACITY = 30;

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 999) * 10000;
  return x - Math.floor(x);
}

function computeGridLayout(count: number, availWidth: number, availHeight: number, maxSize: number) {
  if (count === 0) {
    return { cols: 0, rows: 0, size: maxSize };
  }
  let best = { cols: 1, rows: count, size: 0 };
  for (let cols = 1; cols <= count; cols++) {
    const rows = Math.ceil(count / cols);
    const size = Math.min(availWidth / cols, availHeight / rows, maxSize);
    if (size > best.size) {
      best = { cols, rows, size };
    }
  }
  return best;
}

export function JarVisual({
  trophies,
  shape = DEFAULT_JAR_SHAPE,
  size = "large",
  maxVisible = JAR_CAPACITY,
}: JarVisualProps) {
  const uid = useId();
  const isLarge = size === "large";
  const width = isLarge ? 220 : 120;
  const height = isLarge ? 280 : 150;
  const count = trophies.length;
  const visibleTrophies = trophies.slice(0, Math.min(count, maxVisible));
  const overflow = count - visibleTrophies.length;
  const baseTrophySize = isLarge ? 40 : 26;

  const jarDef = JAR_SHAPES[shape];
  const { innerLeft, innerRight, innerTop, innerBottom } = jarDef;
  const availWidth = innerRight - innerLeft;
  const availHeight = innerBottom - innerTop;

  const layout = computeGridLayout(visibleTrophies.length, availWidth, availHeight, baseTrophySize);
  const trophySize = layout.size * 0.82;
  const colSpacing = layout.cols > 0 ? availWidth / layout.cols : availWidth;
  const rowSpacing = layout.rows > 0 ? availHeight / layout.rows : availHeight;
  const jitterRange = Math.min(colSpacing, rowSpacing) * 0.1;

  const positions = visibleTrophies.map((_, i) => {
    const jitterX = pseudoRandom(i + 1);
    const jitterY = pseudoRandom(i + 50);
    const layer = Math.floor(i / layout.cols);
    const posInLayer = i % layout.cols;
    const x = innerLeft + (posInLayer + 0.5) * colSpacing + (jitterX - 0.5) * jitterRange;
    const y = innerBottom - (layer + 0.5) * rowSpacing + (jitterY - 0.5) * jitterRange;
    return { x, y };
  });

  return (
    <div className="relative inline-block" style={{ width, height }}>
      <svg viewBox="0 0 220 280" width={width} height={height} className="overflow-visible">
        <path
          d={jarDef.path}
          fill="rgba(255,255,255,0.4)"
          stroke="rgba(180,190,195,0.55)"
          strokeWidth="3"
          strokeLinejoin="round"
        />

        <clipPath id={`jar-clip-${uid}`}>
          <path d={jarDef.path} />
        </clipPath>

        <g clipPath={`url(#jar-clip-${uid})`}>
          {visibleTrophies.map((trophy, idx) => {
            const pos = positions[idx];
            return (
              <motion.svg
                key={idx}
                x={pos.x - trophySize / 2}
                width={trophySize}
                height={trophySize}
                viewBox="0 0 100 100"
                initial={{ y: pos.y - 60 - trophySize / 2, opacity: 0 }}
                animate={{ y: pos.y - trophySize / 2, opacity: 1 }}
                transition={{
                  delay: Math.min(idx * 0.03, 0.9),
                  type: "spring",
                  stiffness: 260,
                  damping: 16,
                }}
              >
                <TrophyMascotGraphic
                  cupGradientId={`jar-cup-${uid}-${idx}`}
                  handleGradientId={`jar-handle-${uid}-${idx}`}
                  color={toMascotColorKey(trophy.mascotColor)}
                  expression={toMascotExpressionKey(trophy.mascotExpression)}
                />
              </motion.svg>
            );
          })}
        </g>
      </svg>
      {overflow > 0 && (
        <div className="absolute top-0 right-0 bg-accent-strong text-white text-xs font-bold rounded-full px-2 py-1 shadow-md">
          +{overflow}
        </div>
      )}
    </div>
  );
}
