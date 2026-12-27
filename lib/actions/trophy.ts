"use server";

import { revalidatePath } from "next/cache";
import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import { createTrophySchema } from "@/lib/validations";
import { getMyMascotSettings } from "@/lib/queries/account";
import { NOTIFICATION_TYPE } from "@/lib/notification-types";

export type SaveTrophyFormState = {
  error?: string;
  success?: boolean;
};

export async function saveTrophyAction(
  _prevState: SaveTrophyFormState,
  formData: FormData,
): Promise<SaveTrophyFormState> {
  const userId = await requireUserId();

  const [tValidation, tErrors] = await Promise.all([
    getTranslations("validation"),
    getTranslations("actionErrors"),
  ]);

  const id = formData.get("id");
  const trophyId = typeof id === "string" && id.length > 0 ? id : null;

  const parsed = createTrophySchema(tValidation).safeParse({
    title: formData.get("title"),
    memo: formData.get("memo") ?? "",
    achievedAt: formData.get("achievedAt"),
    categoryId: formData.get("categoryId") ?? "",
    newCategoryName: formData.get("newCategoryName") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? tValidation("formInvalid") };
  }

  const { title, memo, achievedAt, categoryId, newCategoryName } = parsed.data;

  let resolvedCategoryId: string | null = categoryId && categoryId.length > 0 ? categoryId : null;

  if (newCategoryName && newCategoryName.length > 0) {
    const category = await prisma.category.upsert({
      where: { userId_name: { userId, name: newCategoryName } },
      update: {},
      create: { userId, name: newCategoryName },
    });
    resolvedCategoryId = category.id;
  } else if (resolvedCategoryId) {
    // 他人のカテゴリには入れられない
    const owned = await prisma.category.findFirst({
      where: { id: resolvedCategoryId, userId },
      select: { id: true },
    });
    if (!owned) {
      return { error: tErrors("categoryNotFound") };
    }
  }

  const data = {
    title,
    memo: memo && memo.length > 0 ? memo : null,
    achievedAt: new Date(achievedAt),
    categoryId: resolvedCategoryId,
  };

  if (trophyId) {
    const existing = await prisma.trophy.findUnique({ where: { id: trophyId } });
    if (!existing || existing.userId !== userId) {
      return { error: tErrors("trophyNotFound") };
    }
    // 贈られたトロフィーはタイトルを変更させない(カテゴリ・メモ・日付のみ編集可)
    const updateData = existing.givenByUserId ? { ...data, title: existing.title } : data;
    await prisma.trophy.update({ where: { id: trophyId }, data: updateData });
    revalidatePath("/[locale]", "page");
    revalidatePath("/[locale]/trophies", "page");
    revalidatePath("/[locale]/trophies/[id]", "page");
    redirect({ href: `/trophies/${trophyId}`, locale: await getLocale() });
  }

  const mascotSettings = await getMyMascotSettings();
  await prisma.trophy.create({
    data: {
      ...data,
      userId,
      isPublic: false,
      mascotColor: mascotSettings.mascotColor,
      mascotExpression: mascotSettings.mascotExpression,
    },
  });

  revalidatePath("/[locale]", "page");
  revalidatePath("/[locale]/trophies", "page");

  return { success: true };
}

export async function deleteTrophyAction(trophyId: string): Promise<void> {
  const userId = await requireUserId();

  const existing = await prisma.trophy.findUnique({ where: { id: trophyId } });
  if (!existing || existing.userId !== userId) {
    throw new Error((await getTranslations("actionErrors"))("trophyNotFound"));
  }

  await prisma.trophy.delete({ where: { id: trophyId } });

  revalidatePath("/[locale]", "page");
  revalidatePath("/[locale]/trophies", "page");
}

export async function toggleTrophyVisibilityAction(trophyId: string, isPublic: boolean): Promise<void> {
  const userId = await requireUserId();

  const existing = await prisma.trophy.findUnique({ where: { id: trophyId } });
  if (!existing || existing.userId !== userId) {
    throw new Error((await getTranslations("actionErrors"))("trophyNotFound"));
  }

  // 管理者が非公開にしたトロフィーは、公開に戻せない
  const { count } = await prisma.trophy.updateMany({
    where: { id: trophyId, userId, ...(isPublic ? { hiddenByAdminAt: null } : {}) },
    data: { isPublic },
  });
  if (count === 0) {
    revalidatePath("/[locale]/trophies", "page");
    return;
  }

  if (isPublic) {
    const followers = await prisma.follow.findMany({
      where: { followingId: userId },
      select: { followerId: true },
    });
    await prisma.notification.createMany({
      data: followers.map((f) => ({
        type: NOTIFICATION_TYPE.followingPublished,
        userId: f.followerId,
        actorId: userId,
        trophyId,
      })),
      skipDuplicates: true,
    });
  } else {
    await prisma.notification.deleteMany({
      where: { trophyId, type: NOTIFICATION_TYPE.followingPublished },
    });
  }

  revalidatePath("/[locale]/settings", "page");
  revalidatePath("/[locale]/[username]", "page");
}
