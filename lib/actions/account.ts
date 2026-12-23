"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { getLocale, getTranslations } from "next-intl/server";
import { auth, signIn, signOut } from "@/auth";
import { routing } from "@/i18n/routing";
import { prisma } from "@/lib/prisma";
import { createChangePasswordSchema } from "@/lib/validations";
import { toMascotColorKey, toMascotExpressionKey, type MascotColorKey, type MascotExpressionKey } from "@/lib/mascot-presets";
import { toJarShapeKey, type JarShapeKey } from "@/lib/jar-shapes";
import { consumeRateLimits, passwordConfirmRateLimit } from "@/lib/rate-limit";

export async function updateMascotAction(color: MascotColorKey, expression: MascotExpressionKey): Promise<void> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    throw new Error((await getTranslations("actionErrors"))("loginRequired"));
  }

  await prisma.user.update({
    where: { id: userId },
    data: { mascotColor: toMascotColorKey(color), mascotExpression: toMascotExpressionKey(expression) },
  });

  revalidatePath("/[locale]", "page");
  revalidatePath("/[locale]/[username]", "page");
}

export async function updateJarShapeAction(shape: JarShapeKey): Promise<void> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    throw new Error((await getTranslations("actionErrors"))("loginRequired"));
  }

  await prisma.user.update({
    where: { id: userId },
    data: { jarShape: toJarShapeKey(shape) },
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

  if (!(await consumeRateLimits([passwordConfirmRateLimit(userId)]))) {
    return { error: tErrors("tooManyAttempts") };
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
  // sessionVersion を上げて他の端末をログアウトさせ、この端末だけ入り直す
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash, sessionVersion: { increment: 1 } },
  });
  await signIn("credentials", { identifier: user.email, password: parsed.data.newPassword, redirect: false });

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

  if (!(await consumeRateLimits([passwordConfirmRateLimit(userId)]))) {
    return { error: tErrors("tooManyAttempts") };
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
