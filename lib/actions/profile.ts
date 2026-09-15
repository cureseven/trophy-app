import { prisma } from "@/lib/prisma";

export type PublicProfile = {
  id: string;
  username: string;
  createdAt: Date;
};

export async function getPublicProfile(username: string): Promise<PublicProfile | null> {
  const user = await prisma.user.findUnique({
    where: { username },
    select: { id: true, username: true, createdAt: true },
  });
  return user;
}

export async function getTotalTrophyCount(userId: string): Promise<number> {
  return prisma.trophy.count({ where: { userId } });
}

export async function getPublicTrophies(userId: string) {
  return prisma.trophy.findMany({
    where: { userId, isPublic: true },
    orderBy: { achievedAt: "desc" },
    include: { category: true },
  });
}
