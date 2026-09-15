import { prisma } from "@/lib/prisma";
import { toMascotColorKey, toMascotExpressionKey, type MascotColorKey, type MascotExpressionKey } from "@/lib/mascot-presets";
import { toJarShapeKey, type JarShapeKey } from "@/lib/jar-shapes";

export type PublicProfile = {
  id: string;
  username: string;
  createdAt: Date;
  mascotColor: MascotColorKey;
  mascotExpression: MascotExpressionKey;
  jarShape: JarShapeKey;
};

export async function getPublicProfile(username: string): Promise<PublicProfile | null> {
  const user = await prisma.user.findUnique({
    where: { username },
    select: {
      id: true,
      username: true,
      createdAt: true,
      mascotColor: true,
      mascotExpression: true,
      jarShape: true,
    },
  });
  if (!user) {
    return null;
  }
  return {
    ...user,
    mascotColor: toMascotColorKey(user.mascotColor),
    mascotExpression: toMascotExpressionKey(user.mascotExpression),
    jarShape: toJarShapeKey(user.jarShape),
  };
}

export async function getAllTrophyMascots(userId: string) {
  return prisma.trophy.findMany({
    where: { userId },
    select: { mascotColor: true, mascotExpression: true },
  });
}

export async function getPublicTrophies(userId: string) {
  return prisma.trophy.findMany({
    where: { userId, isPublic: true },
    orderBy: { achievedAt: "desc" },
    include: { category: true },
  });
}
