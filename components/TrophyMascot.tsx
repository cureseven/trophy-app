"use client";

import { useId } from "react";
import { useTranslations } from "next-intl";
import {
  MASCOT_COLORS,
  DEFAULT_MASCOT_COLOR,
  DEFAULT_MASCOT_EXPRESSION,
  type MascotColorKey,
  type MascotExpressionKey,
} from "@/lib/mascot-presets";

function MascotFace({ expression }: { expression: MascotExpressionKey }) {
  switch (expression) {
    case "wink":
      return (
        <>
          <ellipse cx="34" cy="55" rx="7" ry="4" fill="#FF9E8A" opacity="0.8" />
          <ellipse cx="66" cy="55" rx="7" ry="4" fill="#FF9E8A" opacity="0.8" />
          <path d="M37 47 Q41 44.5 45 47" fill="none" stroke="#5C3A21" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="59" cy="47" r="3.6" fill="#5C3A21" />
          <path d="M41 57 Q50 66 59 57" fill="none" stroke="#5C3A21" strokeWidth="3" strokeLinecap="round" />
        </>
      );
    case "star":
      return (
        <>
          <ellipse cx="34" cy="55" rx="7" ry="4" fill="#FF9E8A" opacity="0.8" />
          <ellipse cx="66" cy="55" rx="7" ry="4" fill="#FF9E8A" opacity="0.8" />
          <path
            d="M41 42 L42.7 45.3 L46 47 L42.7 48.7 L41 52 L39.3 48.7 L36 47 L39.3 45.3 Z"
            fill="#5C3A21"
          />
          <path
            d="M59 42 L60.7 45.3 L64 47 L60.7 48.7 L59 52 L57.3 48.7 L54 47 L57.3 45.3 Z"
            fill="#5C3A21"
          />
          <path d="M40 57 Q50 67 60 57" fill="none" stroke="#5C3A21" strokeWidth="3" strokeLinecap="round" />
        </>
      );
    case "sleepy":
      return (
        <>
          <ellipse cx="34" cy="55" rx="7" ry="4" fill="#FF9E8A" opacity="0.7" />
          <ellipse cx="66" cy="55" rx="7" ry="4" fill="#FF9E8A" opacity="0.7" />
          <path d="M37 48 Q41 50.5 45 48" fill="none" stroke="#5C3A21" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M55 48 Q59 50.5 63 48" fill="none" stroke="#5C3A21" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M46 59 Q50 61.5 54 59" fill="none" stroke="#5C3A21" strokeWidth="2.6" strokeLinecap="round" />
        </>
      );
    case "happy":
    default:
      return (
        <>
          <ellipse cx="34" cy="55" rx="7" ry="4" fill="#FF9E8A" opacity="0.8" />
          <ellipse cx="66" cy="55" rx="7" ry="4" fill="#FF9E8A" opacity="0.8" />
          <circle cx="41" cy="47" r="3.6" fill="#5C3A21" />
          <circle cx="59" cy="47" r="3.6" fill="#5C3A21" />
          <path d="M42 58 Q50 65 58 58" fill="none" stroke="#5C3A21" strokeWidth="3" strokeLinecap="round" />
        </>
      );
  }
}

type TrophyMascotGraphicProps = {
  cupGradientId: string;
  handleGradientId: string;
  color?: MascotColorKey;
  expression?: MascotExpressionKey;
};

export function TrophyMascotGraphic({
  cupGradientId,
  handleGradientId,
  color = DEFAULT_MASCOT_COLOR,
  expression = DEFAULT_MASCOT_EXPRESSION,
}: TrophyMascotGraphicProps) {
  const palette = MASCOT_COLORS[color];

  return (
    <>
      <defs>
        <linearGradient id={cupGradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.cupFrom} />
          <stop offset="100%" stopColor={palette.cupTo} />
        </linearGradient>
        <linearGradient id={handleGradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={palette.handleFrom} />
          <stop offset="100%" stopColor={palette.handleTo} />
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
      <ellipse cx="50" cy="88" rx="14" ry="5" fill={palette.handleTo} />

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

      <MascotFace expression={expression} />
    </>
  );
}

type TrophyMascotProps = {
  size?: number;
  className?: string;
  color?: MascotColorKey;
  expression?: MascotExpressionKey;
};

export function TrophyMascot({ size = 64, className, color, expression }: TrophyMascotProps) {
  const uid = useId();
  const t = useTranslations("common");

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label={t("mascotAria")}
    >
      <TrophyMascotGraphic
        cupGradientId={`mascot-cup-${uid}`}
        handleGradientId={`mascot-handle-${uid}`}
        color={color}
        expression={expression}
      />
    </svg>
  );
}
