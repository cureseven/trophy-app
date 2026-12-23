import "server-only";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  DEFAULT_MASCOT_COLOR,
  DEFAULT_MASCOT_EXPRESSION,
  toMascotColorKey,
  toMascotExpressionKey,
  type MascotColorKey,
  type MascotExpressionKey,
} from "@/lib/mascot-presets";
import { DEFAULT_JAR_SHAPE, toJarShapeKey, type JarShapeKey } from "@/lib/jar-shapes";

export type MascotSettings = {
  mascotColor: MascotColorKey;
  mascotExpression: MascotExpressionKey;
};

export async function getMyMascotSettings(): Promise<MascotSettings> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return { mascotColor: DEFAULT_MASCOT_COLOR, mascotExpression: DEFAULT_MASCOT_EXPRESSION };
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { mascotColor: true, mascotExpression: true },
  });
  if (!user) {
    return { mascotColor: DEFAULT_MASCOT_COLOR, mascotExpression: DEFAULT_MASCOT_EXPRESSION };
  }

  return {
    mascotColor: toMascotColorKey(user.mascotColor),
    mascotExpression: toMascotExpressionKey(user.mascotExpression),
  };
}

export async function getMyJarShape(): Promise<JarShapeKey> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return DEFAULT_JAR_SHAPE;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { jarShape: true },
  });
  if (!user) {
    return DEFAULT_JAR_SHAPE;
  }

  return toJarShapeKey(user.jarShape);
}
