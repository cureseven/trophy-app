"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/session";
import { NOTIFICATION_TYPE } from "@/lib/notification-types";
import { prisma } from "@/lib/prisma";

export type AdminActionState = { error?: string; done?: boolean };

const field = (formData: FormData, name: string): string => {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
};

export async function deleteUserAction(
  _prevState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await requireAdmin();
  const user = await prisma.user.findUnique({
    where: { id: field(formData, "userId") },
    select: { id: true, username: true },
  });
  if (!user) {
    return { error: "ユーザーが見つかりません" };
  }
  if (field(formData, "confirmUsername") !== user.username) {
    return { error: "ユーザーIDが一致しません" };
  }
  await prisma.$transaction([
    prisma.user.delete({ where: { id: user.id } }),
    prisma.adminAuditLog.create({ data: { action: "user.delete", target: `${user.username} (${user.id})` } }),
  ]);
  return { done: true };
}

export async function hideTrophyAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = field(formData, "trophyId");
  const trophy = await prisma.trophy.findFirst({
    where: { id, isPublic: true },
    select: { title: true, user: { select: { username: true } } },
  });
  if (trophy) {
    await prisma.$transaction([
      prisma.trophy.update({ where: { id }, data: { isPublic: false, hiddenByAdminAt: new Date() } }),
      prisma.notification.deleteMany({ where: { trophyId: id, type: NOTIFICATION_TYPE.followingPublished } }),
      prisma.adminAuditLog.create({
        data: { action: "trophy.hide", target: `${trophy.user.username}「${trophy.title}」` },
      }),
    ]);
  }
  revalidatePath("/admin/trophies");
}

/** 制限を外すだけで、公開するかどうかは持ち主が決める */
export async function unhideTrophyAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = field(formData, "trophyId");
  const trophy = await prisma.trophy.findFirst({
    where: { id, hiddenByAdminAt: { not: null } },
    select: { title: true, user: { select: { username: true } } },
  });
  if (trophy) {
    await prisma.$transaction([
      prisma.trophy.update({ where: { id }, data: { hiddenByAdminAt: null } }),
      prisma.adminAuditLog.create({
        data: { action: "trophy.unhide", target: `${trophy.user.username}「${trophy.title}」` },
      }),
    ]);
  }
  revalidatePath("/admin/trophies");
}

export async function deletePasskeyAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = field(formData, "passkeyId");
  const [passkey, total] = await Promise.all([
    prisma.adminPasskey.findUnique({ where: { id }, select: { name: true } }),
    prisma.adminPasskey.count(),
  ]);
  // 最後の1つは消せない(ログインできなくなる)
  if (passkey && total > 1) {
    await prisma.$transaction([
      prisma.adminPasskey.delete({ where: { id } }),
      prisma.adminAuditLog.create({ data: { action: "passkey.delete", target: passkey.name } }),
    ]);
  }
  revalidatePath("/admin/passkeys");
}
