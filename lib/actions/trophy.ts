"use server";

import { revalidatePath } from "next/cache";
import { getLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { createTrophySchema } from "@/lib/validations";
import { getMyMascotSettings } from "@/lib/actions/account";
import { RECEIVED_JAR_ID } from "@/lib/received-jar";
import { NOTIFICATION_TYPE } from "@/lib/notification-types";

async function requireUserId(): Promise<string> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    throw new Error((await getTranslations("actionErrors"))("loginRequired"));
  }
  return userId;
}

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

export async function getTrophyCount(): Promise<number> {
  const userId = await requireUserId();
  return prisma.trophy.count({ where: { userId } });
}

export async function getCategoriesWithCounts() {
  const userId = await requireUserId();
  const categories = await prisma.category.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    include: {
      trophies: { select: { mascotColor: true, mascotExpression: true } },
    },
  });
  return categories.map((c) => ({
    id: c.id,
    name: c.name,
    colorHex: c.colorHex,
    trophies: c.trophies,
  }));
}

export async function getReceivedTrophyMascots() {
  const userId = await requireUserId();
  return prisma.trophy.findMany({
    where: { userId, givenByUserId: { not: null } },
    orderBy: { achievedAt: "desc" },
    select: { mascotColor: true, mascotExpression: true },
  });
}

export async function getTrophies(categoryId?: string) {
  const userId = await requireUserId();
  const categoryFilter =
    categoryId === RECEIVED_JAR_ID
      ? { givenByUserId: { not: null } }
      : categoryId
        ? { categoryId }
        : {};
  return prisma.trophy.findMany({
    where: {
      userId,
      ...categoryFilter,
    },
    orderBy: { achievedAt: "desc" },
    include: { category: true, givenBy: { select: { username: true } } },
  });
}

export async function toggleTrophyVisibilityAction(trophyId: string, isPublic: boolean): Promise<void> {
  const userId = await requireUserId();

  const existing = await prisma.trophy.findUnique({ where: { id: trophyId } });
  if (!existing || existing.userId !== userId) {
    throw new Error((await getTranslations("actionErrors"))("trophyNotFound"));
  }

  await prisma.trophy.update({ where: { id: trophyId }, data: { isPublic } });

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

export async function getTrophyById(trophyId: string) {
  const userId = await requireUserId();
  const trophy = await prisma.trophy.findUnique({
    where: { id: trophyId },
    include: {
      givenBy: { select: { username: true } },
      category: { select: { name: true, colorHex: true } },
      user: { select: { username: true } },
    },
  });
  if (!trophy) {
    return null;
  }
  const isOwner = trophy.userId === userId;
  if (!isOwner && !trophy.isPublic) {
    return null;
  }
  return { ...trophy, isOwner };
}
