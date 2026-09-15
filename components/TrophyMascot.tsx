"use client";

import { useId } from "react";

type TrophyMascotGraphicProps = {
  cupGradientId: string;
  handleGradientId: string;
};

export function TrophyMascotGraphic({ cupGradientId, handleGradientId }: TrophyMascotGraphicProps) {
  return (
    <>
      <defs>
        <linearGradient id={cupGradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFDD99" />
          <stop offset="100%" stopColor="#F0A020" />
        </linearGradient>
        <linearGradient id={handleGradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F5C168" />
          <stop offset="100%" stopColor="#E8871E" />
        </linearGradient>
      </defs>

      {/* 持ち手 */}
      <path
        d="M23 38 Q15 38 16 52 Q17 64 26 60"
        fill="none"
        stroke={`url(#${handleGradientId})`}
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d="M77 38 Q85 38 84 52 Q83 64 74 60"
        fill="none"
        stroke={`url(#${handleGradientId})`}
        strokeWidth="9"
        strokeLinecap="round"
      />

      {/* 台座 */}
      <ellipse cx="50" cy="88" rx="14" ry="5" fill="#E8871E" />

      {/* カップ本体(もちっと丸いシルエット) */}
      <path
        d="M24 30
           Q24 16 50 16
           Q76 16 76 30
           Q78 55 68 68
           Q58 82 50 82
           Q42 82 32 68
           Q22 55 24 30
           Z"
        fill={`url(#${cupGradientId})`}
      />

      {/* ハイライト */}
      <ellipse
        cx="38"
        cy="30"
        rx="9"
        ry="13"
        fill="#FFF4DC"
        opacity="0.75"
        transform="rotate(-20 38 30)"
      />

      {/* 頬 */}
      <ellipse cx="34" cy="55" rx="7" ry="4" fill="#FF9E8A" opacity="0.8" />
      <ellipse cx="66" cy="55" rx="7" ry="4" fill="#FF9E8A" opacity="0.8" />

      {/* 目 */}
      <circle cx="41" cy="47" r="3.6" fill="#5C3A21" />
      <circle cx="59" cy="47" r="3.6" fill="#5C3A21" />

      {/* 口(にっこり) */}
      <path
        d="M42 58 Q50 65 58 58"
        fill="none"
        stroke="#5C3A21"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </>
  );
}

type TrophyMascotProps = {
  size?: number;
  className?: string;
};

export function TrophyMascot({ size = 64, className }: TrophyMascotProps) {
  const uid = useId();

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label="にっこりトロフィー"
    >
      <TrophyMascotGraphic cupGradientId={`mascot-cup-${uid}`} handleGradientId={`mascot-handle-${uid}`} />
    </svg>
  );
}
