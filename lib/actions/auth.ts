"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { getLocale, getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { createSignUpSchema } from "@/lib/validations";
import { signIn } from "@/auth";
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

  const existing = await prisma.user.findFirst({
    where: { OR: [{ email }, { username }] },
  });
  if (existing) {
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
