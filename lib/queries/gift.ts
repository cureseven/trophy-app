import "server-only";
import { prisma } from "@/lib/prisma";

export async function getGivenTrophyCount(userId: string): Promise<number> {
  return prisma.trophy.count({ where: { givenByUserId: userId } });
}

export type GivenTrophyEntry = {
  id: string;
  title: string;
  memo: string | null;
  givenAt: Date;
  recipientUsername: string;
  mascotColor: string;
  mascotExpression: string;
};

// 受け取った人が後から編集できる値(memo・達成日など)は返さない
export async function getGivenTrophies(userId: string): Promise<GivenTrophyEntry[]> {
  const rows = await prisma.trophy.findMany({
    where: { givenByUserId: userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      giftMemo: true,
      createdAt: true,
      mascotColor: true,
      mascotExpression: true,
      user: { select: { username: true } },
    },
  });
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    memo: r.giftMemo,
    givenAt: r.createdAt,
    recipientUsername: r.user.username,
    mascotColor: r.mascotColor,
    mascotExpression: r.mascotExpression,
  }));
}
