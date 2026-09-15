"use client";

import { motion } from "framer-motion";

type JarVisualProps = {
  count: number;
  size?: "large" | "small";
  maxVisible?: number;
};

const JAR_CAPACITY = 30;

const BEAKER_PATH =
  "M52 44 L66 248 Q68 258 78 258 L142 258 Q152 258 154 248 L165 50 L176 38 L160 44 L148 40 Z";

const TICK_MARKS = [
  { x1: 56.5, y: 110, x2: 68.5 },
  { x1: 59.3, y: 150, x2: 71.3 },
  { x1: 62, y: 190, x2: 74 },
  { x1: 64.8, y: 230, x2: 76.8 },
];

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 999) * 10000;
  return x - Math.floor(x);
}

export function JarVisual({ count, size = "large", maxVisible = JAR_CAPACITY }: JarVisualProps) {
  const isLarge = size === "large";
  const width = isLarge ? 220 : 120;
  const height = isLarge ? 280 : 150;
  const visibleCount = Math.min(count, maxVisible);
  const overflow = count - visibleCount;

  const innerLeft = 68;
  const innerRight = 132;
  const innerBottom = 250;
  const innerTop = 100;
  const perRow = 6;

  const trophies = Array.from({ length: visibleCount }, (_, i) => {
    const jitterX = pseudoRandom(i + 1);
    const jitterY = pseudoRandom(i + 50);
    const layer = Math.floor(i / perRow);
    const posInLayer = i % perRow;
    const x = innerLeft + ((posInLayer + 0.5) / perRow) * (innerRight - innerLeft) + (jitterX - 0.5) * 10;
    const y = Math.max(innerBottom - layer * 22 - jitterY * 8, innerTop);
    const rotate = (pseudoRandom(i + 100) - 0.5) * 26;
    return { x, y, rotate, key: i };
  });

  return (
    <div className="relative inline-block" style={{ width, height }}>
      <svg viewBox="0 0 220 280" width={width} height={height} className="overflow-visible">
        {/* ビーカー本体(ガラス) */}
        <path
          d={BEAKER_PATH}
          fill="rgba(255,255,255,0.4)"
          stroke="rgba(150,165,175,0.6)"
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {/* ハイライト */}
        <path
          d="M60 54 L70 240"
          stroke="rgba(255,255,255,0.85)"
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* 目盛り */}
        {TICK_MARKS.map((t) => (
          <line
            key={t.y}
            x1={t.x1}
            y1={t.y}
            x2={t.x2}
            y2={t.y}
            stroke="rgba(150,165,175,0.6)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        ))}

        <clipPath id={`jar-clip-${size}`}>
          <path d={BEAKER_PATH} />
        </clipPath>

        <g clipPath={`url(#jar-clip-${size})`}>
          {trophies.map((t, idx) => (
            <motion.text
              key={t.key}
              x={t.x}
              fontSize={isLarge ? 22 : 14}
              textAnchor="middle"
              initial={{ opacity: 0, y: t.y - 60, rotate: 0 }}
              animate={{ opacity: 1, y: t.y, rotate: t.rotate }}
              transition={{
                delay: Math.min(idx * 0.03, 0.9),
                type: "spring",
                stiffness: 260,
                damping: 16,
              }}
              style={{ transformOrigin: `${t.x}px ${t.y}px` }}
            >
              🏆
            </motion.text>
          ))}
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
