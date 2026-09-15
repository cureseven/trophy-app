export type JarShapeKey =
  | "jam"
  | "beaker"
  | "goldfish"
  | "mason"
  | "milk"
  | "hex"
  | "egg"
  | "square";

type JarShapeDef = {
  label: string;
  path: string;
  innerLeft: number;
  innerRight: number;
  innerTop: number;
  innerBottom: number;
};

export const JAR_SHAPES: Record<JarShapeKey, JarShapeDef> = {
  jam: {
    label: "ジャム瓶",
    path: "M70 38 L70 60 Q70 75 50 82 L44 245 Q44 262 60 262 L160 262 Q176 262 176 245 L170 82 Q150 75 150 60 L150 38 Z",
    innerLeft: 56,
    innerRight: 164,
    innerTop: 92,
    innerBottom: 250,
  },
  beaker: {
    label: "ビーカー",
    path: "M40 30 L44 50 L44 250 Q44 262 56 262 L164 262 Q176 262 176 250 L176 50 L180 30 Q152 36 108 36 Q64 36 40 30 Z",
    innerLeft: 50,
    innerRight: 170,
    innerTop: 70,
    innerBottom: 250,
  },
  goldfish: {
    label: "金魚鉢",
    path: "M95 30 L95 60 Q95 68 88 72 Q40 95 30 150 Q22 210 60 240 Q90 258 110 258 Q130 258 160 240 Q198 210 190 150 Q180 95 132 72 Q125 68 125 60 L125 30 Z",
    innerLeft: 60,
    innerRight: 160,
    innerTop: 140,
    innerBottom: 245,
  },
  mason: {
    label: "メイソンジャー",
    path: "M56 30 L56 250 Q56 262 68 262 L152 262 Q164 262 164 250 L164 30 Z",
    innerLeft: 60,
    innerRight: 160,
    innerTop: 50,
    innerBottom: 250,
  },
  milk: {
    label: "ミルク瓶",
    path: "M96 30 L96 50 Q96 56 92 60 Q66 78 62 100 L62 250 Q62 262 74 262 L146 262 Q158 262 158 250 L158 100 Q154 78 128 60 Q124 56 124 50 L124 30 Z",
    innerLeft: 66,
    innerRight: 154,
    innerTop: 110,
    innerBottom: 250,
  },
  hex: {
    label: "六角瓶",
    path: "M70 30 L150 30 L172 70 L172 220 L150 262 L70 262 L48 220 L48 70 Z",
    innerLeft: 55,
    innerRight: 165,
    innerTop: 75,
    innerBottom: 250,
  },
  egg: {
    label: "卵型ポット",
    path: "M110 26 Q135 26 145 55 Q168 100 168 160 Q168 225 138 250 Q124 262 110 262 Q96 262 82 250 Q52 225 52 160 Q52 100 75 55 Q85 26 110 26 Z",
    innerLeft: 60,
    innerRight: 160,
    innerTop: 110,
    innerBottom: 250,
  },
  square: {
    label: "角型キャニスター",
    path: "M58 30 Q50 30 50 38 L50 250 Q50 262 62 262 L158 262 Q170 262 170 250 L170 38 Q170 30 162 30 Z",
    innerLeft: 58,
    innerRight: 162,
    innerTop: 45,
    innerBottom: 250,
  },
};

export const DEFAULT_JAR_SHAPE: JarShapeKey = "jam";

export function toJarShapeKey(value: string): JarShapeKey {
  return value in JAR_SHAPES ? (value as JarShapeKey) : DEFAULT_JAR_SHAPE;
}
