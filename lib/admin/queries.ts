import "server-only";
import { requireAdmin } from "@/lib/admin/session";
import { prisma } from "@/lib/prisma";

export const ADMIN_PAGE_SIZE = 50;

const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);

export async function getAdminStats() {
  await requireAdmin();
  const week = { createdAt: { gte: daysAgo(7) } };
  const month = { createdAt: { gte: daysAgo(30) } };
  const [users, usersWeek, usersMonth, trophies, publicTrophies, trophiesWeek, trophiesMonth, logs] =
    await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: week }),
      prisma.user.count({ where: month }),
      prisma.trophy.count(),
      prisma.trophy.count({ where: { isPublic: true } }),
      prisma.trophy.count({ where: week }),
      prisma.trophy.count({ where: month }),
      prisma.adminAuditLog.findMany({ orderBy: { createdAt: "desc" }, take: 20 }),
    ]);
  return { users, usersWeek, usersMonth, trophies, publicTrophies, trophiesWeek, trophiesMonth, logs };
}

// パスワードのハッシュやトロフィーの中身は取り出さない
const userSummary = {
  id: true,
  username: true,
  email: true,
  createdAt: true,
  _count: { select: { trophies: true } },
} as const;

export async function getAdminUsers(query: string, page: number) {
  await requireAdmin();
  const where = query
    ? {
        OR: [
          { username: { contains: query, mode: "insensitive" as const } },
          { email: { contains: query, mode: "insensitive" as const } },
        ],
      }
    : {};
  const [total, users] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      select: userSummary,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * ADMIN_PAGE_SIZE,
      take: ADMIN_PAGE_SIZE,
    }),
  ]);
  return { total, users };
}

export async function getAdminUser(userId: string) {
  await requireAdmin();
  return prisma.user.findUnique({ where: { id: userId }, select: userSummary });
}

export type AdminTrophyFilter = "public" | "hidden";

export async function getAdminTrophies(filter: AdminTrophyFilter, page: number) {
  await requireAdmin();
  const where = filter === "hidden" ? { hiddenByAdminAt: { not: null } } : { isPublic: true };
  const [total, trophies] = await Promise.all([
    prisma.trophy.count({ where }),
    prisma.trophy.findMany({
      where,
      select: {
        id: true,
        title: true,
        memo: true,
        createdAt: true,
        user: { select: { id: true, username: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * ADMIN_PAGE_SIZE,
      take: ADMIN_PAGE_SIZE,
    }),
  ]);
  return { total, trophies };
}

export async function getAdminPasskeys() {
  const { passkeyId } = await requireAdmin();
  const passkeys = await prisma.adminPasskey.findMany({
    select: { id: true, name: true, createdAt: true, lastUsedAt: true },
    orderBy: { createdAt: "asc" },
  });
  return { currentId: passkeyId, passkeys };
}
