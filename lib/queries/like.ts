import "server-only";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";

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
