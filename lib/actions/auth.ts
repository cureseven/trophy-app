"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { headers } from "next/headers";
import { getLocale, getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { createSignUpSchema } from "@/lib/validations";
import { signIn } from "@/auth";
import { clientIp, consumeRateLimits, signUpRateLimit } from "@/lib/rate-limit";
import { routing } from "@/i18n/routing";

export type SignUpFormState = {
  error?: string;
};

export async function signUpAction(
  _prevState: SignUpFormState,
  formData: FormData,
): Promise<SignUpFormState> {
  const [tValidation, tErrors] = await Promise.all([
    getTranslations("validation"),
    getTranslations("actionErrors"),
  ]);

  const parsed = createSignUpSchema(tValidation).safeParse({
    username: formData.get("username"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? tValidation("formInvalid") };
  }

  const { username, email, password } = parsed.data;

  if (!(await consumeRateLimits([signUpRateLimit(clientIp(await headers()))]))) {
    return { error: tErrors("tooManyAttempts") };
  }

  // 「Alice」と「alice」のような紛らわしい重複を作らせない
  const existing = await prisma.$queryRaw<{ id: string }[]>`
    SELECT "id" FROM "User"
    WHERE lower("username") = lower(${username}) OR lower("email") = lower(${email})
    LIMIT 1
  `;
  if (existing.length > 0) {
    return { error: tErrors("accountTaken") };
  }

  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: { username, email, passwordHash },
  });

  const locale = await getLocale();
  const homePath = locale === routing.defaultLocale ? "/" : `/${locale}`;

  try {
    await signIn("credentials", { identifier: email, password, redirectTo: homePath });
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: tErrors("autoLoginFailed") };
    }
    throw error;
  }

  return {};
}
