import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { resolveAdminSite, type AdminSite } from "@/lib/admin/config";
import { prisma } from "@/lib/prisma";

const SESSION_SECONDS = 60 * 60;
const CHALLENGE_SECONDS = 5 * 60;

const isProduction = process.env.NODE_ENV === "production";
// __Host- を付けると、他のサブドメインからは同じ名前の Cookie を送り込めない
const cookieName = (name: string) => (isProduction ? `__Host-${name}` : name);
const SESSION_COOKIE = cookieName("admin_session");
const CHALLENGE_COOKIE = cookieName("admin_challenge");

const cookieOptions = (maxAge: number) =>
  ({ httpOnly: true, secure: isProduction, sameSite: "strict", path: "/", maxAge }) as const;

export const hashToken = (token: string): string => createHash("sha256").update(token).digest("hex");

const newToken = (): string => randomBytes(32).toString("base64url");

/** 管理画面のドメイン以外からの呼び出しは、存在しないものとして扱う */
export async function requireAdminSite(): Promise<AdminSite> {
  const site = resolveAdminSite((await headers()).get("host"));
  if (!site) {
    notFound();
  }
  return site;
}

export const getAdminSession = cache(async (): Promise<{ passkeyId: string } | null> => {
  await requireAdminSite();
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) {
    return null;
  }
  return prisma.adminSession.findFirst({
    where: { id: hashToken(token), expiresAt: { gt: new Date() } },
    select: { passkeyId: true },
  });
});

/** 管理画面のデータ取得と操作は、必ず最初にこれを呼ぶ */
export async function requireAdmin(): Promise<{ passkeyId: string }> {
  const session = await getAdminSession();
  if (!session) {
    redirect("/login");
  }
  return session;
}

export async function createAdminSession(passkeyId: string): Promise<void> {
  const token = newToken();
  await prisma.adminSession.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  await prisma.adminSession.create({
    data: { id: hashToken(token), passkeyId, expiresAt: new Date(Date.now() + SESSION_SECONDS * 1000) },
  });
  (await cookies()).set(SESSION_COOKIE, token, cookieOptions(SESSION_SECONDS));
}

export async function destroyAdminSession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await prisma.adminSession.deleteMany({ where: { id: hashToken(token) } });
  }
  store.set(SESSION_COOKIE, "", cookieOptions(0));
}

export async function saveChallenge(challenge: string): Promise<void> {
  const token = newToken();
  await prisma.adminChallenge.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  await prisma.adminChallenge.create({
    data: { id: hashToken(token), challenge, expiresAt: new Date(Date.now() + CHALLENGE_SECONDS * 1000) },
  });
  (await cookies()).set(CHALLENGE_COOKIE, token, cookieOptions(CHALLENGE_SECONDS));
}

/** チャレンジは1回だけ使える。期限切れや使用済みなら null */
export async function consumeChallenge(): Promise<string | null> {
  const store = await cookies();
  const token = store.get(CHALLENGE_COOKIE)?.value;
  if (!token) {
    return null;
  }
  store.set(CHALLENGE_COOKIE, "", cookieOptions(0));
  const id = hashToken(token);
  const record = await prisma.adminChallenge.findFirst({ where: { id, expiresAt: { gt: new Date() } } });
  if (!record) {
    return null;
  }
  const { count } = await prisma.adminChallenge.deleteMany({ where: { id } });
  return count === 1 ? record.challenge : null;
}
