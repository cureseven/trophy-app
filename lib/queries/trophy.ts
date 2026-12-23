import "server-only";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { RECEIVED_JAR_ID } from "@/lib/received-jar";

export async function getTrophyCount(): Promise<number> {
  const userId = await requireUserId();
  return prisma.trophy.count({ where: { userId } });
}

export async function getCategoriesWithCounts() {
  const userId = await requireUserId();
  const categories = await prisma.category.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    include: {
      // 過去に他人のトロフィーが紛れ込んでいても数えない
      trophies: { where: { userId }, select: { mascotColor: true, mascotExpression: true } },
    },
  });
  return categories.map((c) => ({
    id: c.id,
    name: c.name,
    colorHex: c.colorHex,
    trophies: c.trophies,
  }));
}

export async function getReceivedTrophyMascots() {
  const userId = await requireUserId();
  return prisma.trophy.findMany({
    where: { userId, givenByUserId: { not: null } },
    orderBy: { achievedAt: "desc" },
    select: { mascotColor: true, mascotExpression: true },
  });
}

export async function getTrophies(categoryId?: string) {
  const userId = await requireUserId();
  const categoryFilter =
    categoryId === RECEIVED_JAR_ID
      ? { givenByUserId: { not: null } }
      : categoryId
        ? { categoryId }
        : {};
  return prisma.trophy.findMany({
    where: {
      userId,
      ...categoryFilter,
    },
    orderBy: { achievedAt: "desc" },
    include: { category: true, givenBy: { select: { username: true } } },
  });
}

export async function getTrophyById(trophyId: string) {
  const userId = await requireUserId();
  const trophy = await prisma.trophy.findUnique({
    where: { id: trophyId },
    include: {
      givenBy: { select: { username: true } },
      category: { select: { name: true, colorHex: true } },
      user: { select: { username: true } },
    },
  });
  if (!trophy) {
    return null;
  }
  const isOwner = trophy.userId === userId;
  if (!isOwner && !trophy.isPublic) {
    return null;
  }
  return { ...trophy, isOwner };
}
