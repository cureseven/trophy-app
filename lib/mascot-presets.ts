export type MascotColorKey = "gold" | "pink" | "blue" | "green" | "purple";
export type MascotExpressionKey = "happy" | "wink" | "star" | "sleepy";

type MascotColorPalette = {
  cupFrom: string;
  cupTo: string;
  handleFrom: string;
  handleTo: string;
};

export const MASCOT_COLORS: Record<MascotColorKey, MascotColorPalette> = {
  gold: { cupFrom: "#FFDD99", cupTo: "#F0A020", handleFrom: "#F5C168", handleTo: "#E8871E" },
  pink: { cupFrom: "#FFD9E6", cupTo: "#F072A0", handleFrom: "#F8A8C4", handleTo: "#E85D8E" },
  blue: { cupFrom: "#CBEBFF", cupTo: "#4FA0E0", handleFrom: "#9AD1F5", handleTo: "#3B8AC9" },
  green: { cupFrom: "#DFF5CB", cupTo: "#6CBF4A", handleFrom: "#B6E39A", handleTo: "#57A83A" },
  purple: { cupFrom: "#E9DBFF", cupTo: "#9B6FE0", handleFrom: "#C9AEF2", handleTo: "#8459C9" },
};

export const MASCOT_EXPRESSIONS: Record<MascotExpressionKey, true> = {
  happy: true,
  wink: true,
  star: true,
  sleepy: true,
};

export const DEFAULT_MASCOT_COLOR: MascotColorKey = "gold";
export const DEFAULT_MASCOT_EXPRESSION: MascotExpressionKey = "happy";

export function toMascotColorKey(value: string): MascotColorKey {
  return Object.hasOwn(MASCOT_COLORS, value) ? (value as MascotColorKey) : DEFAULT_MASCOT_COLOR;
}

export function toMascotExpressionKey(value: string): MascotExpressionKey {
  return Object.hasOwn(MASCOT_EXPRESSIONS, value) ? (value as MascotExpressionKey) : DEFAULT_MASCOT_EXPRESSION;
}
