"use server";

import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

async function requireUserId(): Promise<string> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    throw new Error((await getTranslations("actionErrors"))("loginRequired"));
  }
  return userId;
}

export async function toggleLikeAction(trophyId: string): Promise<void> {
  const userId = await requireUserId();

  const existing = await prisma.like.findUnique({
    where: { trophyId_userId: { trophyId, userId } },
  });

  if (existing) {
    await prisma.like.delete({ where: { id: existing.id } });
  } else {
    await prisma.like.create({ data: { trophyId, userId } });
  }

  revalidatePath("/[locale]/[username]/trophies", "page");
  revalidatePath("/[locale]/trophies", "page");
}

export async function getLikeCounts(trophyIds: string[]): Promise<Record<string, number>> {
  if (trophyIds.length === 0) {
    return {};
  }
  const rows = await prisma.like.groupBy({
    by: ["trophyId"],
    where: { trophyId: { in: trophyIds } },
    _count: { trophyId: true },
  });
  return Object.fromEntries(rows.map((r) => [r.trophyId, r._count.trophyId]));
}

export async function getMyLikedTrophyIds(trophyIds: string[]): Promise<Set<string>> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId || trophyIds.length === 0) {
    return new Set();
  }
  const rows = await prisma.like.findMany({
    where: { userId, trophyId: { in: trophyIds } },
    select: { trophyId: true },
  });
  return new Set(rows.map((r) => r.trophyId));
}

export type LikerEntry = {
  id: string;
  username: string;
  mascotColor: string;
  mascotExpression: string;
};

export async function getLikers(trophyId: string): Promise<LikerEntry[]> {
  const userId = await requireUserId();

  const trophy = await prisma.trophy.findUnique({ where: { id: trophyId } });
  if (!trophy || trophy.userId !== userId) {
    throw new Error((await getTranslations("actionErrors"))("trophyNotFound"));
  }

  const rows = await prisma.like.findMany({
    where: { trophyId },
    orderBy: { createdAt: "desc" },
    include: { user: { select: { id: true, username: true, mascotColor: true, mascotExpression: true } } },
  });

  return rows.map((r) => ({
    id: r.user.id,
    username: r.user.username,
    mascotColor: r.user.mascotColor,
    mascotExpression: r.user.mascotExpression,
  }));
}
