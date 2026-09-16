import Matter from "matter-js";
import { JAR_SHAPES, type JarShapeKey } from "@/lib/jar-shapes";

function quadraticPoint(
  p0: { x: number; y: number },
  cx: number,
  cy: number,
  x: number,
  y: number,
  t: number,
) {
  const mt = 1 - t;
  return {
    x: mt * mt * p0.x + 2 * mt * t * cx + t * t * x,
    y: mt * mt * p0.y + 2 * mt * t * cy + t * t * y,
  };
}

/** Walks a jar shape's wall definition into a flat polyline of points.
 * Curves are deliberately approximated coarsely (few, longer straight
 * segments) rather than finely sampled: the walls are invisible collision
 * geometry only, and many short adjacent segments around a tight curve
 * make Matter.js's solver unstable (bodies can catch on the tiny angle
 * between segments and get launched at extreme speed). */
function jarWallPolyline(shape: JarShapeKey, curveSteps = 1): { x: number; y: number }[] {
  const def = JAR_SHAPES[shape];
  const points: { x: number; y: number }[] = [def.wallStart];
  let cursor = def.wallStart;

  for (const segment of def.wallSegments) {
    if (segment.type === "L") {
      points.push({ x: segment.x, y: segment.y });
      cursor = segment;
    } else {
      for (let i = 1; i <= curveSteps; i++) {
        points.push(quadraticPoint(cursor, segment.cx, segment.cy, segment.x, segment.y, i / curveSteps));
      }
      cursor = { x: segment.x, y: segment.y };
    }
  }

  return points;
}

/** Builds static Matter.js wall bodies tracing a jar shape's inner walls,
 * leaving the mouth open so trophies can fall in from above. */
export function buildJarWalls(shape: JarShapeKey, thickness = 8): Matter.Body[] {
  const points = jarWallPolyline(shape);
  const walls: Matter.Body[] = [];

  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    if (length < 0.5) {
      continue;
    }
    const angle = Math.atan2(b.y - a.y, b.x - a.x);
    // Extend each segment past its exact endpoints so consecutive wall
    // rectangles overlap generously at the joint instead of meeting exactly
    // edge-to-edge. Two bodies that only just touch (rather than clearly
    // overlap) are the classic case where Matter's narrow-phase can produce
    // an ambiguous or discontinuous contact normal at the seam.
    const overlap = thickness;
    walls.push(
      Matter.Bodies.rectangle((a.x + b.x) / 2, (a.y + b.y) / 2, length + overlap, thickness, {
        isStatic: true,
        angle,
        friction: 0.5,
        restitution: 0,
      }),
    );
  }

  return walls;
}

export function getJarMouth(shape: JarShapeKey) {
  return JAR_SHAPES[shape].mouth;
}
