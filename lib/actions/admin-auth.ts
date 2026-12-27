"use server";

import { headers } from "next/headers";
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
  type AuthenticationResponseJSON,
  type AuthenticatorTransportFuture,
  type PublicKeyCredentialCreationOptionsJSON,
  type PublicKeyCredentialRequestOptionsJSON,
  type RegistrationResponseJSON,
} from "@simplewebauthn/server";
import {
  consumeChallenge,
  createAdminSession,
  destroyAdminSession,
  getAdminSession,
  hashToken,
  requireAdminSite,
  saveChallenge,
} from "@/lib/admin/session";
import { prisma } from "@/lib/prisma";
import { adminAuthRateLimit, clientIp, consumeRateLimits } from "@/lib/rate-limit";

const RP_NAME = "Trophy Jar 管理画面";
// 管理者は1人なので、同じパスキー保管先には1つだけ作られるように固定する
const ADMIN_USER_ID = new TextEncoder().encode("trophy-admin");

export type AdminAuthResult = { ok: true } | { ok: false; error: string };
type OptionsResult<T> = { ok: true; options: T } | { ok: false; error: string };

const fail = (error: string) => ({ ok: false, error }) as const;
const TOO_MANY = "試行回数が多すぎます。しばらくしてからやり直してください";

async function withinRateLimit(): Promise<boolean> {
  return consumeRateLimits([adminAuthRateLimit(clientIp(await headers()))]);
}

/** 登録できるのは、ログイン中の管理者か、有効な登録トークンを持つ人だけ */
async function canRegister(setupToken: string | null): Promise<boolean> {
  if (setupToken === null) {
    return Boolean(await getAdminSession());
  }
  if (typeof setupToken !== "string") {
    return false;
  }
  const record = await prisma.adminSetupToken.findFirst({
    where: { id: hashToken(setupToken), usedAt: null, expiresAt: { gt: new Date() } },
  });
  return Boolean(record);
}

export async function beginRegistrationAction(
  setupToken: string | null,
): Promise<OptionsResult<PublicKeyCredentialCreationOptionsJSON>> {
  const site = await requireAdminSite();
  if (!(await withinRateLimit())) {
    return fail(TOO_MANY);
  }
  if (!(await canRegister(setupToken))) {
    return fail("登録リンクが無効か、期限が切れています");
  }

  const passkeys = await prisma.adminPasskey.findMany({ select: { id: true, transports: true } });
  const options = await generateRegistrationOptions({
    rpName: RP_NAME,
    rpID: site.rpID,
    userID: ADMIN_USER_ID,
    userName: "admin",
    attestationType: "none",
    excludeCredentials: passkeys.map((p) => ({
      id: p.id,
      transports: p.transports as AuthenticatorTransportFuture[],
    })),
    authenticatorSelection: { residentKey: "required", userVerification: "required" },
  });
  await saveChallenge(options.challenge);
  return { ok: true, options };
}

export async function finishRegistrationAction(
  setupToken: string | null,
  name: string,
  response: RegistrationResponseJSON,
): Promise<AdminAuthResult> {
  const site = await requireAdminSite();
  const label = typeof name === "string" ? name.trim().slice(0, 40) : "";
  if (!label) {
    return fail("パスキーの名前を入力してください");
  }
  if (!(await canRegister(setupToken))) {
    return fail("登録リンクが無効か、期限が切れています");
  }
  const expectedChallenge = await consumeChallenge();
  if (!expectedChallenge) {
    return fail("時間切れです。もう一度やり直してください");
  }

  let credential;
  try {
    const verification = await verifyRegistrationResponse({
      response,
      expectedChallenge,
      expectedOrigin: site.origin,
      expectedRPID: site.rpID,
      requireUserVerification: true,
    });
    if (!verification.verified || !verification.registrationInfo) {
      return fail("パスキーを確認できませんでした");
    }
    credential = verification.registrationInfo.credential;
  } catch (error) {
    console.error("admin passkey registration failed", error);
    return fail("パスキーを確認できませんでした");
  }

  if (setupToken !== null) {
    // 同時に使われても、登録できるのは1回だけ
    const { count } = await prisma.adminSetupToken.updateMany({
      where: { id: hashToken(setupToken), usedAt: null, expiresAt: { gt: new Date() } },
      data: { usedAt: new Date() },
    });
    if (count !== 1) {
      return fail("登録リンクが無効か、期限が切れています");
    }
  }

  await prisma.$transaction([
    prisma.adminPasskey.create({
      data: {
        id: credential.id,
        publicKey: credential.publicKey,
        counter: credential.counter,
        transports: response.response.transports ?? [],
        name: label,
      },
    }),
    prisma.adminAuditLog.create({ data: { action: "passkey.add", target: label } }),
  ]);
  if (setupToken !== null) {
    await createAdminSession(credential.id);
  }
  return { ok: true };
}

export async function beginLoginAction(): Promise<OptionsResult<PublicKeyCredentialRequestOptionsJSON>> {
  const site = await requireAdminSite();
  if (!(await withinRateLimit())) {
    return fail(TOO_MANY);
  }
  // 登録済みの ID は返さず、端末に保存されたパスキーから選ばせる
  const options = await generateAuthenticationOptions({ rpID: site.rpID, userVerification: "required" });
  await saveChallenge(options.challenge);
  return { ok: true, options };
}

export async function finishLoginAction(response: AuthenticationResponseJSON): Promise<AdminAuthResult> {
  const site = await requireAdminSite();
  const expectedChallenge = await consumeChallenge();
  if (!expectedChallenge) {
    return fail("時間切れです。もう一度やり直してください");
  }
  const passkey =
    typeof response?.id === "string" ? await prisma.adminPasskey.findUnique({ where: { id: response.id } }) : null;
  if (!passkey) {
    return fail("このパスキーは登録されていません");
  }

  let newCounter: number;
  try {
    const verification = await verifyAuthenticationResponse({
      response,
      expectedChallenge,
      expectedOrigin: site.origin,
      expectedRPID: site.rpID,
      requireUserVerification: true,
      credential: {
        id: passkey.id,
        publicKey: new Uint8Array(passkey.publicKey),
        counter: Number(passkey.counter),
        transports: passkey.transports as AuthenticatorTransportFuture[],
      },
    });
    if (!verification.verified) {
      return fail("パスキーを確認できませんでした");
    }
    newCounter = verification.authenticationInfo.newCounter;
  } catch (error) {
    console.error("admin passkey login failed", error);
    return fail("パスキーを確認できませんでした");
  }

  await prisma.adminPasskey.update({
    where: { id: passkey.id },
    data: { counter: newCounter, lastUsedAt: new Date() },
  });
  await createAdminSession(passkey.id);
  return { ok: true };
}

export async function adminLogoutAction(): Promise<void> {
  await requireAdminSite();
  await destroyAdminSession();
}
