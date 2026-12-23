"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";

export async function toggleLikeAction(trophyId: string): Promise<void> {
  const userId = await requireUserId();

  const existing = await prisma.like.findUnique({
    where: { trophyId_userId: { trophyId, userId } },
  });

  if (existing) {
    await prisma.like.delete({ where: { id: existing.id } });
  } else {
    // 非公開のトロフィーには、持ち主以外はいいねできない
    const likable = await prisma.trophy.findFirst({
      where: { id: trophyId, OR: [{ isPublic: true }, { userId }] },
      select: { id: true },
    });
    // 表示中に非公開にされた場合もあるので、エラーにはせず一覧を読み直して消す
    if (likable) {
      await prisma.like.create({ data: { trophyId, userId } });
    }
  }

  revalidatePath("/[locale]/[username]/trophies", "page");
  revalidatePath("/[locale]/trophies", "page");
}
