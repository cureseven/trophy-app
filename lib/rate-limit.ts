import "server-only";
import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";

export type RateLimitRule = { key: string; limit: number; windowSeconds: number };

const MINUTE = 60;
const HOUR = 60 * MINUTE;

export function clientIp(requestHeaders: Headers): string {
  // Vercel ではこれらのヘッダーはプラットフォーム側で上書きされる
  return (
    requestHeaders.get("x-real-ip") ??
    requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

export function loginRateLimits(account: string, ip: string) {
  const perAccountAndIp = { key: `login:account-ip:${account}:${ip}`, limit: 10, windowSeconds: 15 * MINUTE };
  const perAccount = { key: `login:account:${account}`, limit: 50, windowSeconds: HOUR };
  const perIp = { key: `login:ip:${ip}`, limit: 30, windowSeconds: 15 * MINUTE };
  return { all: [perAccountAndIp, perAccount, perIp], resetOnSuccess: [perAccountAndIp, perAccount] };
}

export const signUpRateLimit = (ip: string): RateLimitRule => ({
  key: `signup:ip:${ip}`,
  limit: 5,
  windowSeconds: HOUR,
});

export const passwordConfirmRateLimit = (userId: string): RateLimitRule => ({
  key: `password-confirm:${userId}`,
  limit: 10,
  windowSeconds: 15 * MINUTE,
});

export const giftRateLimit = (userId: string): RateLimitRule => ({
  key: `gift:${userId}`,
  limit: 20,
  windowSeconds: HOUR,
});

// ユーザーIDの総当たりで一覧を作られないようにする
export const userSearchRateLimit = (userId: string): RateLimitRule => ({
  key: `user-search:${userId}`,
  limit: 30,
  windowSeconds: 15 * MINUTE,
});

export const adminAuthRateLimit = (ip: string): RateLimitRule => ({
  key: `admin-auth:ip:${ip}`,
  limit: 30,
  windowSeconds: 15 * MINUTE,
});

// キーにはメールアドレスやIPが含まれるので、ハッシュ化して保存する
function hashKey(key: string): string {
  return createHash("sha256").update(key).digest("hex");
}

async function consume({ key, limit, windowSeconds }: RateLimitRule): Promise<boolean> {
  const hashed = hashKey(key);
  const now = new Date();
  const resetAt = new Date(now.getTime() + windowSeconds * 1000);
  // 同時に大量のリクエストが来ても数え漏れないよう、1文で加算する
  const rows = await prisma.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimit" ("key", "count", "resetAt") VALUES (${hashed}, 1, ${resetAt})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."resetAt" <= ${now} THEN 1 ELSE "RateLimit"."count" + 1 END,
      "resetAt" = CASE WHEN "RateLimit"."resetAt" <= ${now} THEN ${resetAt} ELSE "RateLimit"."resetAt" END
    RETURNING "count"
  `;
  const count = rows[0]?.count ?? 1;
  if (count === 1) {
    await prisma.rateLimit.deleteMany({ where: { resetAt: { lt: now } } });
  }
  return count <= limit;
}

/** 試行を1回記録し、すべての上限内なら true を返す */
export async function consumeRateLimits(rules: RateLimitRule[]): Promise<boolean> {
  const results = await Promise.all(rules.map(consume));
  return results.every(Boolean);
}

export async function resetRateLimits(rules: RateLimitRule[]): Promise<void> {
  await prisma.rateLimit.deleteMany({ where: { key: { in: rules.map((r) => hashKey(r.key)) } } });
}
