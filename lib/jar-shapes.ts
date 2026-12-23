export type JarShapeKey =
  | "jam"
  | "beaker"
  | "goldfish"
  | "mason"
  | "milk"
  | "hex"
  | "egg"
  | "square";

export type WallSegment =
  | { type: "L"; x: number; y: number }
  | { type: "Q"; cx: number; cy: number; x: number; y: number };

type JarShapeDef = {
  path: string;
  innerLeft: number;
  innerRight: number;
  innerTop: number;
  innerBottom: number;
  /** Physical container walls, as a path from one side of the mouth to the
   * other (excluding the mouth itself, so bodies can fall in from above). */
  wallStart: { x: number; y: number };
  wallSegments: WallSegment[];
  mouth: { x1: number; x2: number; y: number };
  /** Below this y the interior is wide enough for trophies at full collision size (only needed for jars with a narrow neck). */
  bodyStartY?: number;
};

export const JAR_SHAPES: Record<JarShapeKey, JarShapeDef> = {
  jam: {
    path: "M70 38 L70 60 Q70 75 50 82 L44 245 Q44 262 60 262 L160 262 Q176 262 176 245 L170 82 Q150 75 150 60 L150 38 Z",
    innerLeft: 56,
    innerRight: 164,
    innerTop: 92,
    innerBottom: 250,
    wallStart: { x: 70, y: 38 },
    wallSegments: [
      { type: "L", x: 70, y: 60 },
      { type: "Q", cx: 70, cy: 75, x: 50, y: 82 },
      { type: "L", x: 44, y: 245 },
      { type: "Q", cx: 44, cy: 262, x: 60, y: 262 },
      { type: "L", x: 160, y: 262 },
      { type: "Q", cx: 176, cy: 262, x: 176, y: 245 },
      { type: "L", x: 170, y: 82 },
      { type: "Q", cx: 150, cy: 75, x: 150, y: 60 },
      { type: "L", x: 150, y: 38 },
    ],
    mouth: { x1: 70, x2: 150, y: 38 },
  },
  beaker: {
    path: "M40 30 L44 50 L44 250 Q44 262 56 262 L164 262 Q176 262 176 250 L176 50 L180 30 Q152 36 108 36 Q64 36 40 30 Z",
    innerLeft: 50,
    innerRight: 170,
    innerTop: 70,
    innerBottom: 250,
    wallStart: { x: 44, y: 50 },
    wallSegments: [
      { type: "L", x: 44, y: 250 },
      { type: "Q", cx: 44, cy: 262, x: 56, y: 262 },
      { type: "L", x: 164, y: 262 },
      { type: "Q", cx: 176, cy: 262, x: 176, y: 250 },
      { type: "L", x: 176, y: 50 },
    ],
    mouth: { x1: 44, x2: 176, y: 50 },
  },
  goldfish: {
    path: "M95 30 L95 60 Q95 68 88 72 Q40 95 30 150 Q22 210 60 240 Q90 258 110 258 Q130 258 160 240 Q198 210 190 150 Q180 95 132 72 Q125 68 125 60 L125 30 Z",
    innerLeft: 60,
    innerRight: 160,
    innerTop: 140,
    innerBottom: 245,
    wallStart: { x: 95, y: 30 },
    wallSegments: [
      { type: "L", x: 95, y: 60 },
      { type: "Q", cx: 95, cy: 68, x: 88, y: 72 },
      { type: "Q", cx: 40, cy: 95, x: 30, y: 150 },
      { type: "Q", cx: 22, cy: 210, x: 60, y: 240 },
      { type: "Q", cx: 90, cy: 258, x: 110, y: 258 },
      { type: "Q", cx: 130, cy: 258, x: 160, y: 240 },
      { type: "Q", cx: 198, cy: 210, x: 190, y: 150 },
      { type: "Q", cx: 180, cy: 95, x: 132, y: 72 },
      { type: "Q", cx: 125, cy: 68, x: 125, y: 60 },
      { type: "L", x: 125, y: 30 },
    ],
    mouth: { x1: 95, x2: 125, y: 30 },
    bodyStartY: 100,
  },
  mason: {
    path: "M56 30 L56 250 Q56 262 68 262 L152 262 Q164 262 164 250 L164 30 Z",
    innerLeft: 60,
    innerRight: 160,
    innerTop: 50,
    innerBottom: 250,
    wallStart: { x: 56, y: 30 },
    wallSegments: [
      { type: "L", x: 56, y: 250 },
      { type: "Q", cx: 56, cy: 262, x: 68, y: 262 },
      { type: "L", x: 152, y: 262 },
      { type: "Q", cx: 164, cy: 262, x: 164, y: 250 },
      { type: "L", x: 164, y: 30 },
    ],
    mouth: { x1: 56, x2: 164, y: 30 },
  },
  milk: {
    path: "M96 30 L96 50 Q96 56 92 60 Q66 78 62 100 L62 250 Q62 262 74 262 L146 262 Q158 262 158 250 L158 100 Q154 78 128 60 Q124 56 124 50 L124 30 Z",
    innerLeft: 66,
    innerRight: 154,
    innerTop: 110,
    innerBottom: 250,
    wallStart: { x: 96, y: 30 },
    wallSegments: [
      { type: "L", x: 96, y: 50 },
      { type: "Q", cx: 96, cy: 56, x: 92, y: 60 },
      { type: "Q", cx: 66, cy: 78, x: 62, y: 100 },
      { type: "L", x: 62, y: 250 },
      { type: "Q", cx: 62, cy: 262, x: 74, y: 262 },
      { type: "L", x: 146, y: 262 },
      { type: "Q", cx: 158, cy: 262, x: 158, y: 250 },
      { type: "L", x: 158, y: 100 },
      { type: "Q", cx: 154, cy: 78, x: 128, y: 60 },
      { type: "Q", cx: 124, cy: 56, x: 124, y: 50 },
      { type: "L", x: 124, y: 30 },
    ],
    mouth: { x1: 96, x2: 124, y: 30 },
    bodyStartY: 105,
  },
  hex: {
    path: "M70 30 L150 30 L172 70 L172 220 L150 262 L70 262 L48 220 L48 70 Z",
    innerLeft: 55,
    innerRight: 165,
    innerTop: 75,
    innerBottom: 250,
    wallStart: { x: 150, y: 30 },
    wallSegments: [
      { type: "L", x: 172, y: 70 },
      { type: "L", x: 172, y: 220 },
      { type: "L", x: 150, y: 262 },
      { type: "L", x: 70, y: 262 },
      { type: "L", x: 48, y: 220 },
      { type: "L", x: 48, y: 70 },
      { type: "L", x: 70, y: 30 },
    ],
    mouth: { x1: 70, x2: 150, y: 30 },
  },
  egg: {
    path: "M110 26 Q135 26 145 55 Q168 100 168 160 Q168 225 138 250 Q124 262 110 262 Q96 262 82 250 Q52 225 52 160 Q52 100 75 55 Q85 26 110 26 Z",
    innerLeft: 60,
    innerRight: 160,
    innerTop: 110,
    innerBottom: 250,
    wallStart: { x: 145, y: 55 },
    wallSegments: [
      { type: "Q", cx: 168, cy: 100, x: 168, y: 160 },
      { type: "Q", cx: 168, cy: 225, x: 138, y: 250 },
      { type: "Q", cx: 124, cy: 262, x: 110, y: 262 },
      { type: "Q", cx: 96, cy: 262, x: 82, y: 250 },
      { type: "Q", cx: 52, cy: 225, x: 52, y: 160 },
      { type: "Q", cx: 52, cy: 100, x: 75, y: 55 },
    ],
    mouth: { x1: 75, x2: 145, y: 55 },
  },
  square: {
    path: "M58 30 Q50 30 50 38 L50 250 Q50 262 62 262 L158 262 Q170 262 170 250 L170 38 Q170 30 162 30 Z",
    innerLeft: 58,
    innerRight: 162,
    innerTop: 45,
    innerBottom: 250,
    wallStart: { x: 58, y: 30 },
    wallSegments: [
      { type: "Q", cx: 50, cy: 30, x: 50, y: 38 },
      { type: "L", x: 50, y: 250 },
      { type: "Q", cx: 50, cy: 262, x: 62, y: 262 },
      { type: "L", x: 158, y: 262 },
      { type: "Q", cx: 170, cy: 262, x: 170, y: 250 },
      { type: "L", x: 170, y: 38 },
      { type: "Q", cx: 170, cy: 30, x: 162, y: 30 },
    ],
    mouth: { x1: 58, x2: 162, y: 30 },
  },
};

export const DEFAULT_JAR_SHAPE: JarShapeKey = "jam";

export function toJarShapeKey(value: string): JarShapeKey {
  return Object.hasOwn(JAR_SHAPES, value) ? (value as JarShapeKey) : DEFAULT_JAR_SHAPE;
}
