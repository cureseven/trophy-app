"use server";

import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { toMascotColorKey, toMascotExpressionKey, type MascotColorKey, type MascotExpressionKey } from "@/lib/mascot-presets";

async function requireUserId(): Promise<string> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    throw new Error((await getTranslations("actionErrors"))("loginRequired"));
  }
  return userId;
}

export async function followAction(targetUserId: string): Promise<void> {
  const userId = await requireUserId();
  if (userId === targetUserId) {
    throw new Error((await getTranslations("actionErrors"))("cannotFollowSelf"));
  }

  await prisma.follow.upsert({
    where: { followerId_followingId: { followerId: userId, followingId: targetUserId } },
    update: {},
    create: { followerId: userId, followingId: targetUserId },
  });

  revalidatePath("/[locale]/[username]", "page");
  revalidatePath("/[locale]/settings", "page");
}

export async function unfollowAction(targetUserId: string): Promise<void> {
  const userId = await requireUserId();

  await prisma.follow.deleteMany({
    where: { followerId: userId, followingId: targetUserId },
  });

  revalidatePath("/[locale]/[username]", "page");
  revalidatePath("/[locale]/settings", "page");
}

export async function getFollowCounts(userId: string): Promise<{ followers: number; following: number }> {
  const [followers, following] = await Promise.all([
    prisma.follow.count({ where: { followingId: userId } }),
    prisma.follow.count({ where: { followerId: userId } }),
  ]);
  return { followers, following };
}

export async function isFollowing(targetUserId: string): Promise<boolean> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId || userId === targetUserId) {
    return false;
  }
  const follow = await prisma.follow.findUnique({
    where: { followerId_followingId: { followerId: userId, followingId: targetUserId } },
  });
  return Boolean(follow);
}

export type FollowListEntry = {
  id: string;
  username: string;
  isFollowedByMe: boolean;
  mascotColor: MascotColorKey;
  mascotExpression: MascotExpressionKey;
};

export async function getFollowers(userId: string): Promise<FollowListEntry[]> {
  const currentUserId = (await auth())?.user?.id;

  const rows = await prisma.follow.findMany({
    where: { followingId: userId },
    orderBy: { createdAt: "desc" },
    include: {
      follower: { select: { id: true, username: true, mascotColor: true, mascotExpression: true } },
    },
  });

  const myFollowingIds = currentUserId
    ? new Set(
        (
          await prisma.follow.findMany({
            where: { followerId: currentUserId },
            select: { followingId: true },
          })
        ).map((f) => f.followingId),
      )
    : new Set<string>();

  return rows.map((r) => ({
    id: r.follower.id,
    username: r.follower.username,
    isFollowedByMe: myFollowingIds.has(r.follower.id),
    mascotColor: toMascotColorKey(r.follower.mascotColor),
    mascotExpression: toMascotExpressionKey(r.follower.mascotExpression),
  }));
}

export async function getDiscoverableUsers(): Promise<FollowListEntry[]> {
  const currentUserId = await requireUserId();

  const [users, following] = await Promise.all([
    prisma.user.findMany({
      where: { id: { not: currentUserId } },
      select: { id: true, username: true, mascotColor: true, mascotExpression: true },
    }),
    prisma.follow.findMany({
      where: { followerId: currentUserId },
      select: { followingId: true },
    }),
  ]);

  const followingIds = new Set(following.map((f) => f.followingId));

  return users.map((u) => ({
    id: u.id,
    username: u.username,
    isFollowedByMe: followingIds.has(u.id),
    mascotColor: toMascotColorKey(u.mascotColor),
    mascotExpression: toMascotExpressionKey(u.mascotExpression),
  }));
}

export async function getFollowing(userId: string): Promise<FollowListEntry[]> {
  const currentUserId = (await auth())?.user?.id;

  const rows = await prisma.follow.findMany({
    where: { followerId: userId },
    orderBy: { createdAt: "desc" },
    include: {
      following: { select: { id: true, username: true, mascotColor: true, mascotExpression: true } },
    },
  });

  const myFollowingIds = currentUserId
    ? new Set(
        (
          await prisma.follow.findMany({
            where: { followerId: currentUserId },
            select: { followingId: true },
          })
        ).map((f) => f.followingId),
      )
    : new Set<string>();

  return rows.map((r) => ({
    id: r.following.id,
    username: r.following.username,
    isFollowedByMe: myFollowingIds.has(r.following.id),
    mascotColor: toMascotColorKey(r.following.mascotColor),
    mascotExpression: toMascotExpressionKey(r.following.mascotExpression),
  }));
}
