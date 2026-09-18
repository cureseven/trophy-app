"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { getLocale, getTranslations } from "next-intl/server";
import { auth, signOut } from "@/auth";
import { routing } from "@/i18n/routing";
import { prisma } from "@/lib/prisma";
import { createChangePasswordSchema } from "@/lib/validations";
import {
  DEFAULT_MASCOT_COLOR,
  DEFAULT_MASCOT_EXPRESSION,
  toMascotColorKey,
  toMascotExpressionKey,
  type MascotColorKey,
  type MascotExpressionKey,
} from "@/lib/mascot-presets";
import { DEFAULT_JAR_SHAPE, toJarShapeKey, type JarShapeKey } from "@/lib/jar-shapes";

export type MascotSettings = {
  mascotColor: MascotColorKey;
  mascotExpression: MascotExpressionKey;
};

export async function getMyMascotSettings(): Promise<MascotSettings> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return { mascotColor: DEFAULT_MASCOT_COLOR, mascotExpression: DEFAULT_MASCOT_EXPRESSION };
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { mascotColor: true, mascotExpression: true },
  });
  if (!user) {
    return { mascotColor: DEFAULT_MASCOT_COLOR, mascotExpression: DEFAULT_MASCOT_EXPRESSION };
  }

  return {
    mascotColor: toMascotColorKey(user.mascotColor),
    mascotExpression: toMascotExpressionKey(user.mascotExpression),
  };
}

export async function updateMascotAction(color: MascotColorKey, expression: MascotExpressionKey): Promise<void> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    throw new Error((await getTranslations("actionErrors"))("loginRequired"));
  }

  await prisma.user.update({
    where: { id: userId },
    data: { mascotColor: color, mascotExpression: expression },
  });

  revalidatePath("/[locale]", "page");
  revalidatePath("/[locale]/[username]", "page");
}

export async function getMyJarShape(): Promise<JarShapeKey> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return DEFAULT_JAR_SHAPE;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { jarShape: true },
  });
  if (!user) {
    return DEFAULT_JAR_SHAPE;
  }

  return toJarShapeKey(user.jarShape);
}

export async function updateJarShapeAction(shape: JarShapeKey): Promise<void> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    throw new Error((await getTranslations("actionErrors"))("loginRequired"));
  }

  await prisma.user.update({
    where: { id: userId },
    data: { jarShape: shape },
  });

  revalidatePath("/[locale]", "page");
  revalidatePath("/[locale]/[username]", "page");
}

export type ChangePasswordFormState = {
  error?: string;
  success?: boolean;
};

export async function changePasswordAction(
  _prevState: ChangePasswordFormState,
  formData: FormData,
): Promise<ChangePasswordFormState> {
  const [tValidation, tErrors] = await Promise.all([
    getTranslations("validation"),
    getTranslations("actionErrors"),
  ]);

  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    throw new Error(tErrors("loginRequired"));
  }

  const parsed = createChangePasswordSchema(tValidation).safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    newPasswordConfirm: formData.get("newPasswordConfirm"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? tValidation("formInvalid") };
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    return { error: tErrors("userNotFound") };
  }

  const isValid = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
  if (!isValid) {
    return { error: tErrors("currentPasswordWrong") };
  }

  const passwordHash = await bcrypt.hash(parsed.data.newPassword, 10);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });

  return { success: true };
}

export type DeleteAccountFormState = {
  error?: string;
};

export async function deleteAccountAction(
  _prevState: DeleteAccountFormState,
  formData: FormData,
): Promise<DeleteAccountFormState> {
  const tErrors = await getTranslations("actionErrors");

  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    throw new Error(tErrors("loginRequired"));
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    return { error: tErrors("userNotFound") };
  }

  const isValid = await bcrypt.compare(String(formData.get("password") ?? ""), user.passwordHash);
  if (!isValid) {
    return { error: tErrors("currentPasswordWrong") };
  }

  await prisma.user.delete({ where: { id: userId } });

  const locale = await getLocale();
  const loginPath = locale === routing.defaultLocale ? "/login" : `/${locale}/login`;
  await signOut({ redirectTo: loginPath });
  return {};
}
