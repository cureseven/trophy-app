"use server";

import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { consumeRateLimits, userSearchRateLimit } from "@/lib/rate-limit";
import { toMascotColorKey, toMascotExpressionKey } from "@/lib/mascot-presets";
import type { FollowListEntry } from "@/lib/queries/follow";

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

export type SearchUserResult = { user: FollowListEntry | null; error?: string };

// ユーザーの一覧は見せず、IDが完全に一致した1人だけを返す(大文字小文字は区別しない)
export async function searchUserAction(username: string): Promise<SearchUserResult> {
  const userId = await requireUserId();
  const query = typeof username === "string" ? username.trim() : "";
  if (!query) {
    return { user: null };
  }
  if (!(await consumeRateLimits([userSearchRateLimit(userId)]))) {
    return { user: null, error: (await getTranslations("actionErrors"))("tooManyAttempts") };
  }

  const rows = await prisma.$queryRaw<{ id: string; username: string; mascotColor: string; mascotExpression: string }[]>`
    SELECT "id", "username", "mascotColor", "mascotExpression" FROM "User"
    WHERE lower("username") = lower(${query}) AND "id" <> ${userId}
    ORDER BY ("username" = ${query}) DESC
    LIMIT 1
  `;
  const found = rows[0];
  if (!found) {
    return { user: null };
  }

  const follow = await prisma.follow.findUnique({
    where: { followerId_followingId: { followerId: userId, followingId: found.id } },
  });
  return {
    user: {
      id: found.id,
      username: found.username,
      isFollowedByMe: Boolean(follow),
      mascotColor: toMascotColorKey(found.mascotColor),
      mascotExpression: toMascotExpressionKey(found.mascotExpression),
    },
  };
}
