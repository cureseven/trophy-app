"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { trophySchema } from "@/lib/validations";

async function requireUserId(): Promise<string> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    throw new Error("ログインが必要です");
  }
  return userId;
}

export type CreateTrophyFormState = {
  error?: string;
  success?: boolean;
};

export async function createTrophyAction(
  _prevState: CreateTrophyFormState,
  formData: FormData,
): Promise<CreateTrophyFormState> {
  const userId = await requireUserId();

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

  await prisma.trophy.create({
    data: {
      userId,
      title,
      memo: memo && memo.length > 0 ? memo : null,
      achievedAt: new Date(achievedAt),
      categoryId: resolvedCategoryId,
    },
  });

  revalidatePath("/");
  revalidatePath("/trophies");

  return { success: true };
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
    include: { _count: { select: { trophies: true } } },
  });
  return categories.map((c) => ({
    id: c.id,
    name: c.name,
    colorHex: c.colorHex,
    count: c._count.trophies,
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
