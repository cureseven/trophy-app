"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { trophySchema } from "@/lib/validations";
import { getMyMascotSettings } from "@/lib/actions/account";

async function requireUserId(): Promise<string> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    throw new Error("ログインが必要です");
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

  const id = formData.get("id");
  const trophyId = typeof id === "string" && id.length > 0 ? id : null;

  const parsed = trophySchema.safeParse({
    title: formData.get("title"),
    memo: formData.get("memo") ?? "",
    achievedAt: formData.get("achievedAt"),
    categoryId: formData.get("categoryId") ?? "",
    newCategoryName: formData.get("newCategoryName") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "入力内容を確認してください" };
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
      return { error: "トロフィーが見つかりません" };
    }
    // 贈られたトロフィーはタイトルを変更させない(カテゴリ・メモ・日付のみ編集可)
    const updateData = existing.givenByUserId ? { ...data, title: existing.title } : data;
    await prisma.trophy.update({ where: { id: trophyId }, data: updateData });
    revalidatePath("/");
    revalidatePath("/trophies");
    redirect("/trophies");
  }

  const mascotSettings = await getMyMascotSettings();
  await prisma.trophy.create({
    data: {
      ...data,
      userId,
      mascotColor: mascotSettings.mascotColor,
      mascotExpression: mascotSettings.mascotExpression,
    },
  });

  revalidatePath("/");
  revalidatePath("/trophies");

  return { success: true };
}

export async function deleteTrophyAction(trophyId: string): Promise<void> {
  const userId = await requireUserId();

  const existing = await prisma.trophy.findUnique({ where: { id: trophyId } });
  if (!existing || existing.userId !== userId) {
    throw new Error("トロフィーが見つかりません");
  }

  await prisma.trophy.delete({ where: { id: trophyId } });

  revalidatePath("/");
  revalidatePath("/trophies");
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

export async function getTrophies(categoryId?: string) {
  const userId = await requireUserId();
  return prisma.trophy.findMany({
    where: {
      userId,
      ...(categoryId ? { categoryId } : {}),
    },
    orderBy: { achievedAt: "desc" },
    include: { category: true },
  });
}

export async function toggleTrophyVisibilityAction(trophyId: string, isPublic: boolean): Promise<void> {
  const userId = await requireUserId();

  const existing = await prisma.trophy.findUnique({ where: { id: trophyId } });
  if (!existing || existing.userId !== userId) {
    throw new Error("トロフィーが見つかりません");
  }

  await prisma.trophy.update({ where: { id: trophyId }, data: { isPublic } });

  revalidatePath("/settings");
  revalidatePath("/[username]", "page");
}

export async function getTrophyById(trophyId: string) {
  const userId = await requireUserId();
  const trophy = await prisma.trophy.findUnique({
    where: { id: trophyId },
    include: { givenBy: { select: { username: true } } },
  });
  if (!trophy || trophy.userId !== userId) {
    return null;
  }
  return trophy;
}
