"use server";

import { AuthError, CredentialsSignin } from "next-auth";
import { getLocale, getTranslations } from "next-intl/server";
import { signIn } from "@/auth";
import { RATE_LIMITED_CODE } from "@/lib/rate-limit-code";
import { createLoginSchema } from "@/lib/validations";
import { routing } from "@/i18n/routing";

export type LoginFormState = {
  error?: string;
};

export async function loginAction(
  _prevState: LoginFormState,
  formData: FormData,
): Promise<LoginFormState> {
  const [tValidation, tErrors] = await Promise.all([
    getTranslations("validation"),
    getTranslations("actionErrors"),
  ]);

  const parsed = createLoginSchema(tValidation).safeParse({
    identifier: formData.get("identifier"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? tValidation("formInvalid") };
  }

  const locale = await getLocale();
  const homePath = locale === routing.defaultLocale ? "/" : `/${locale}`;

  try {
    await signIn("credentials", {
      identifier: parsed.data.identifier,
      password: parsed.data.password,
      redirectTo: homePath,
    });
  } catch (error) {
    if (error instanceof CredentialsSignin && error.code === RATE_LIMITED_CODE) {
      return { error: tErrors("tooManyAttempts") };
    }
    if (error instanceof AuthError) {
      return { error: tErrors("invalidCredentials") };
    }
    throw error;
  }

  return {};
}
