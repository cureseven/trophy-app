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
  const trophySize = isLarge ? 40 : 26;

  const jarDef = JAR_SHAPES[shape];
  const { innerLeft, innerRight, innerTop, innerBottom } = jarDef;
  const perRow = 4;

  const positions = visibleTrophies.map((_, i) => {
    const jitterX = pseudoRandom(i + 1);
    const jitterY = pseudoRandom(i + 50);
    const layer = Math.floor(i / perRow);
    const posInLayer = i % perRow;
    const x =
      innerLeft + ((posInLayer + 0.5) / perRow) * (innerRight - innerLeft) + (jitterX - 0.5) * 12;
    const y = Math.max(innerBottom - layer * 18 - jitterY * 10, innerTop);
    const rotate = (pseudoRandom(i + 100) - 0.5) * 30;
    return { x, y, rotate };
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

        {/* ハイライト */}
        <path
          d={`M${innerLeft - 6} ${innerTop - 2} L${innerLeft - 10} ${innerBottom - 15}`}
          stroke="rgba(255,255,255,0.85)"
          strokeWidth="6"
          strokeLinecap="round"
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
                animate={{ y: pos.y - trophySize / 2, opacity: 1, rotate: pos.rotate }}
                transition={{
                  delay: Math.min(idx * 0.03, 0.9),
                  type: "spring",
                  stiffness: 260,
                  damping: 16,
                }}
                style={{ transformOrigin: `${trophySize / 2}px ${trophySize / 2}px` }}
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
