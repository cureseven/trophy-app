"use client";

import { useEffect, useId, useRef } from "react";
import Matter from "matter-js";
import { TrophyMascotGraphic } from "@/components/TrophyMascot";
import { toMascotColorKey, toMascotExpressionKey } from "@/lib/mascot-presets";
import { JAR_SHAPES, DEFAULT_JAR_SHAPE, type JarShapeKey } from "@/lib/jar-shapes";
import { buildJarWalls, getJarMouth } from "@/lib/jar-physics";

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
const WALL_THICKNESS = 8;
// Distance between settled trophy centres, as a fraction of a trophy's size.
const OVERLAP_SPACING = 0.5;
const GROW_STEP = 1.03;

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
  const trophySize = isLarge ? 40 : 52;
  const trophyRadius = trophySize / 2;

  const jarDef = JAR_SHAPES[shape];
  const mouth = getJarMouth(shape);
  const groupRefs = useRef<(SVGGElement | null)[]>([]);

  // Settled trophies sit OVERLAP_SPACING * size apart, so every jar overlaps
  // them by the same amount. Some jar necks (goldfish, milk) are too narrow
  // for that: bodies fall through the neck at a smaller collision radius and
  // are grown to the full radius once they reach the wide part of the jar
  // (bodyStartY). The rendered mascot icon keeps its size regardless.
  const mouthWidth = mouth.x2 - mouth.x1;
  const targetRadius = trophySize * (OVERLAP_SPACING / 2);
  const neckLimit = (mouthWidth / 2 - WALL_THICKNESS / 2) * 0.9;
  const physicsRadius = Math.min(targetRadius, neckLimit);
  const growStartY = jarDef.bodyStartY;

  function spawnPosition(idx: number) {
    const margin = physicsRadius * 1.15;
    const span = Math.max(mouthWidth - margin * 2, 1);
    const x = mouth.x1 + margin + pseudoRandom(idx + 1) * span;
    // Kept close to the mouth: a long fall before a body first meets the
    // walls builds up enough speed that a single physics step can carry it
    // past a wall's thickness entirely (tunnelling), which then reads as an
    // explosive, physically-implausible launch once it does hit something.
    const y = mouth.y - 20 - pseudoRandom(idx + 50) * 10;
    return { x, y };
  }

  function applyTransform(el: SVGGElement, x: number, y: number, angleRad: number) {
    const deg = (angleRad * 180) / Math.PI;
    el.setAttribute("transform", `translate(${x} ${y}) rotate(${deg})`);
  }

  useEffect(() => {
    groupRefs.current.forEach((el, idx) => {
      if (!el) {
        return;
      }
      const spawn = spawnPosition(idx);
      applyTransform(el, spawn.x, spawn.y, 0);
    });

    if (visibleTrophies.length === 0) {
      return;
    }

    const engine = Matter.Engine.create({
      positionIterations: 12,
      velocityIterations: 10,
    });
    engine.gravity.y = 1;

    const walls = buildJarWalls(shape, WALL_THICKNESS);
    Matter.Composite.add(engine.world, walls);

    // Bodies are dropped in one at a time rather than all created at once:
    // each has time to fall clear of the mouth before the next arrives, so
    // they never spawn overlapping one another there.
    const bodies: Matter.Body[] = [];
    const timeouts: ReturnType<typeof setTimeout>[] = [];
    visibleTrophies.forEach((_, idx) => {
      const timeout = setTimeout(() => {
        const spawn = spawnPosition(idx);
        const body = Matter.Bodies.circle(spawn.x, spawn.y, physicsRadius, {
          restitution: 0,
          friction: 0.5,
          frictionAir: 0.02,
          density: 0.001,
        });
        bodies[idx] = body;
        Matter.Composite.add(engine.world, body);
      }, idx * 220);
      timeouts.push(timeout);
    });

    let running = true;
    let lastTime = performance.now();
    let accumulator = 0;
    const FIXED_STEP = 1000 / 60;

    function tick(now: number) {
      if (!running) {
        return;
      }
      // Step the engine at a fixed, small dt regardless of the actual frame
      // rate. A single large variable-sized update (e.g. after a slow frame)
      // lets fast-moving circles tunnel through the thin wall segments.
      accumulator += Math.min(now - lastTime, 100);
      lastTime = now;
      while (accumulator >= FIXED_STEP) {
        Matter.Engine.update(engine, FIXED_STEP);
        accumulator -= FIXED_STEP;

        // Safety net: a body wedged between two nearly-parallel wall
        // segments (or landing squarely on another body) can occasionally
        // pick up an unrealistic, explosive velocity from the solver's
        // penetration correction. Clamping speed every step keeps a rare
        // bad correction from ever being visible, without touching the
        // jar's day-to-day settling behaviour.
        bodies.forEach((body) => {
          const speed = Math.hypot(body.velocity.x, body.velocity.y);
          const MAX_SPEED = 12;
          if (speed > MAX_SPEED) {
            const scale = MAX_SPEED / speed;
            Matter.Body.setVelocity(body, { x: body.velocity.x * scale, y: body.velocity.y * scale });
          }
        });
      }

      bodies.forEach((body, idx) => {
        if (
          growStartY !== undefined &&
          body.circleRadius !== undefined &&
          body.circleRadius < targetRadius &&
          body.position.y > growStartY
        ) {
          const factor = Math.min(GROW_STEP, targetRadius / body.circleRadius);
          Matter.Body.scale(body, factor, factor);
        }

        // Safety net: on rare occasions the solver can launch a body wedged
        // in a tight curved passage well outside the jar entirely. Rather
        // than let it vanish off-screen forever, drop it back in to re-settle.
        const escaped =
          !Number.isFinite(body.position.x) ||
          !Number.isFinite(body.position.y) ||
          body.position.y > jarDef.innerBottom + 40 ||
          Math.abs(body.position.x - 110) > 160;
        if (escaped) {
          const respawn = spawnPosition(idx);
          Matter.Body.setPosition(body, respawn);
          Matter.Body.setVelocity(body, { x: 0, y: 0 });
          Matter.Body.setAngularVelocity(body, 0);
        }

        const el = groupRefs.current[idx];
        if (el) {
          applyTransform(el, body.position.x, body.position.y, body.angle);
        }
      });

      requestAnimationFrame(tick);
    }

    const frame = requestAnimationFrame(tick);

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      timeouts.forEach(clearTimeout);
      Matter.Composite.clear(engine.world, false);
      Matter.Engine.clear(engine);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shape, trophySize, visibleTrophies.length]);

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

        <clipPath id={`jar-clip-${uid}`}>
          <path d={jarDef.path} />
        </clipPath>

        <g clipPath={`url(#jar-clip-${uid})`}>
          {visibleTrophies.map((trophy, idx) => (
            <g key={idx} ref={(el) => { groupRefs.current[idx] = el; }}>
              <svg
                x={-trophyRadius}
                y={-trophyRadius}
                width={trophySize}
                height={trophySize}
                viewBox="0 0 100 100"
              >
                <TrophyMascotGraphic
                  cupGradientId={`jar-cup-${uid}-${idx}`}
                  handleGradientId={`jar-handle-${uid}-${idx}`}
                  color={toMascotColorKey(trophy.mascotColor)}
                  expression={toMascotExpressionKey(trophy.mascotExpression)}
                />
              </svg>
            </g>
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
