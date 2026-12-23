import "server-only";
import { getTranslations } from "next-intl/server";
import { auth } from "@/auth";

export async function requireUserId(): Promise<string> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    throw new Error((await getTranslations("actionErrors"))("loginRequired"));
  }
  return userId;
}
