import "server-only";
import { prisma } from "@/lib/prisma";

export async function getGivenTrophyCount(userId: string): Promise<number> {
  return prisma.trophy.count({ where: { givenByUserId: userId } });
}

export type GivenTrophyEntry = {
  id: string;
  title: string;
  memo: string | null;
  achievedAt: Date;
  recipientUsername: string;
  mascotColor: string;
  mascotExpression: string;
};

export async function getGivenTrophies(userId: string): Promise<GivenTrophyEntry[]> {
  const rows = await prisma.trophy.findMany({
    where: { givenByUserId: userId },
    orderBy: { achievedAt: "desc" },
    include: { user: { select: { username: true } } },
  });
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    memo: r.memo,
    achievedAt: r.achievedAt,
    recipientUsername: r.user.username,
    mascotColor: r.mascotColor,
    mascotExpression: r.mascotExpression,
  }));
}
