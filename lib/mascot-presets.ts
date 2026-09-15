export type MascotColorKey = "gold" | "pink" | "blue" | "green" | "purple";
export type MascotExpressionKey = "happy" | "wink" | "star" | "sleepy";

type MascotColorPalette = {
  cupFrom: string;
  cupTo: string;
  handleFrom: string;
  handleTo: string;
  label: string;
};

export const MASCOT_COLORS: Record<MascotColorKey, MascotColorPalette> = {
  gold: { cupFrom: "#FFDD99", cupTo: "#F0A020", handleFrom: "#F5C168", handleTo: "#E8871E", label: "ゴールド" },
  pink: { cupFrom: "#FFD9E6", cupTo: "#F072A0", handleFrom: "#F8A8C4", handleTo: "#E85D8E", label: "ピンク" },
  blue: { cupFrom: "#CBEBFF", cupTo: "#4FA0E0", handleFrom: "#9AD1F5", handleTo: "#3B8AC9", label: "ブルー" },
  green: { cupFrom: "#DFF5CB", cupTo: "#6CBF4A", handleFrom: "#B6E39A", handleTo: "#57A83A", label: "グリーン" },
  purple: { cupFrom: "#E9DBFF", cupTo: "#9B6FE0", handleFrom: "#C9AEF2", handleTo: "#8459C9", label: "パープル" },
};

export const MASCOT_EXPRESSIONS: Record<MascotExpressionKey, { label: string }> = {
  happy: { label: "にっこり" },
  wink: { label: "ウインク" },
  star: { label: "キラキラ" },
  sleepy: { label: "ねむそう" },
};

export const DEFAULT_MASCOT_COLOR: MascotColorKey = "gold";
export const DEFAULT_MASCOT_EXPRESSION: MascotExpressionKey = "happy";

export function toMascotColorKey(value: string): MascotColorKey {
  return value in MASCOT_COLORS ? (value as MascotColorKey) : DEFAULT_MASCOT_COLOR;
}

export function toMascotExpressionKey(value: string): MascotExpressionKey {
  return value in MASCOT_EXPRESSIONS ? (value as MascotExpressionKey) : DEFAULT_MASCOT_EXPRESSION;
}
