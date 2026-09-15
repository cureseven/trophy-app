"use server";

import { getLocale } from "next-intl/server";
import { signOut } from "@/auth";
import { routing } from "@/i18n/routing";

export async function logoutAction() {
  const locale = await getLocale();
  const loginPath = locale === routing.defaultLocale ? "/login" : `/${locale}/login`;
  await signOut({ redirectTo: loginPath });
}
