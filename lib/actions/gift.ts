"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { giveTrophySchema } from "@/lib/validations";
import { getMyMascotSettings } from "@/lib/actions/account";

export type GiveTrophyFormState = {
  error?: string;
  success?: boolean;
};

export async function giveTrophyAction(
  targetUserId: string,
  _prevState: GiveTrophyFormState,
  formData: FormData,
): Promise<GiveTrophyFormState> {
  const session = await auth();
  const giverId = session?.user?.id;
  if (!giverId) {
    throw new Error("ログインが必要です");
  }
  if (giverId === targetUserId) {
    return { error: "自分自身にトロフィーは贈れません" };
  }

  const parsed = giveTrophySchema.safeParse({
    title: formData.get("title"),
    memo: formData.get("memo") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "入力内容を確認してください" };
  }

  const targetUser = await prisma.user.findUnique({ where: { id: targetUserId } });
  if (!targetUser) {
    return { error: "ユーザーが見つかりません" };
  }

  const mascotSettings = await getMyMascotSettings();

  await prisma.trophy.create({
    data: {
      userId: targetUserId,
      title: parsed.data.title,
      memo: parsed.data.memo && parsed.data.memo.length > 0 ? parsed.data.memo : null,
      achievedAt: new Date(),
      isPublic: false,
      givenByUserId: giverId,
      mascotColor: mascotSettings.mascotColor,
      mascotExpression: mascotSettings.mascotExpression,
    },
  });

  revalidatePath("/[username]", "page");
  revalidatePath("/[username]/trophies", "page");

  return { success: true };
}
