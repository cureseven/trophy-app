"use server";

import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";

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
