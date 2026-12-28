"use server";

import { revalidatePath } from "next/cache";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { createGiveTrophySchema } from "@/lib/validations";
import { getMyMascotSettings } from "@/lib/queries/account";
import { consumeRateLimits, giftRateLimit } from "@/lib/rate-limit";
import { NOTIFICATION_TYPE } from "@/lib/notification-types";

export type GiveTrophyFormState = {
  error?: string;
  success?: boolean;
};

export async function giveTrophyAction(
  targetUserId: string,
  _prevState: GiveTrophyFormState,
  formData: FormData,
): Promise<GiveTrophyFormState> {
  const [tValidation, tErrors] = await Promise.all([
    getTranslations("validation"),
    getTranslations("actionErrors"),
  ]);

  const session = await auth();
  const giverId = session?.user?.id;
  if (!giverId) {
    throw new Error(tErrors("loginRequired"));
  }
  if (giverId === targetUserId) {
    return { error: tErrors("cannotGiveSelf") };
  }

  const parsed = createGiveTrophySchema(tValidation).safeParse({
    title: formData.get("title"),
    memo: formData.get("memo") ?? "",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? tValidation("formInvalid") };
  }

  if (!(await consumeRateLimits([giftRateLimit(giverId)]))) {
    return { error: tErrors("tooManyAttempts") };
  }

  const targetUser = await prisma.user.findUnique({ where: { id: targetUserId } });
  if (!targetUser) {
    return { error: tErrors("userNotFound") };
  }

  const mascotSettings = await getMyMascotSettings();
  const memo = parsed.data.memo && parsed.data.memo.length > 0 ? parsed.data.memo : null;

  const trophy = await prisma.trophy.create({
    data: {
      userId: targetUserId,
      title: parsed.data.title,
      memo,
      giftMemo: memo,
      achievedAt: new Date(),
      isPublic: false,
      givenByUserId: giverId,
      mascotColor: mascotSettings.mascotColor,
      mascotExpression: mascotSettings.mascotExpression,
    },
  });

  await prisma.notification.create({
    data: {
      type: NOTIFICATION_TYPE.trophyReceived,
      userId: targetUserId,
      actorId: giverId,
      trophyId: trophy.id,
    },
  });

  revalidatePath("/[locale]/[username]", "page");
  revalidatePath("/[locale]/[username]/trophies", "page");

  return { success: true };
}
