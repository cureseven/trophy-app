"use client";

import { motion } from "framer-motion";

type JarVisualProps = {
  count: number;
  size?: "large" | "small";
  maxVisible?: number;
};

const JAR_CAPACITY = 30;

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

  const innerLeft = 55;
  const innerRight = 165;
  const innerBottom = 250;
  const innerTop = 95;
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
        <rect x="78" y="8" width="64" height="18" rx="7" fill="var(--accent-strong)" />
        <rect x="64" y="22" width="92" height="16" rx="6" fill="var(--accent)" />
        <path
          d="M62 46
             Q62 38 76 38
             L144 38
             Q158 38 158 46
             L172 232
             Q172 262 142 262
             L78 262
             Q48 262 48 232
             Z"
          fill="rgba(255,255,255,0.5)"
          stroke="rgba(210,180,130,0.55)"
          strokeWidth="3"
        />
        <path
          d="M68 54 L62 224"
          stroke="rgba(255,255,255,0.85)"
          strokeWidth="7"
          strokeLinecap="round"
        />

        <clipPath id={`jar-clip-${size}`}>
          <path d="M62 46 Q62 38 76 38 L144 38 Q158 38 158 46 L172 232 Q172 262 142 262 L78 262 Q48 262 48 232 Z" />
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
