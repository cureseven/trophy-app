import { cache } from "react";
import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { authConfig } from "@/auth.config";
import { clientIp, consumeRateLimits, loginRateLimits, resetRateLimits } from "@/lib/rate-limit";
import { RATE_LIMITED_CODE } from "@/lib/rate-limit-code";

class TooManyAttemptsError extends CredentialsSignin {
  code = RATE_LIMITED_CODE;
}

// 1リクエスト内で auth() が何度呼ばれても、DBを読むのは1回にする
const findSessionVersion = cache(async (userId: string): Promise<number | null> => {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { sessionVersion: true } });
  return user?.sessionVersion ?? null;
});

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  session: { strategy: "jwt" },
  providers: [
    Credentials({
      credentials: {
        identifier: {},
        password: {},
      },
      authorize: async (credentials, request) => {
        const identifier = credentials?.identifier;
        const password = credentials?.password;
        if (typeof identifier !== "string" || typeof password !== "string") {
          return null;
        }

        const user = await prisma.user.findFirst({
          where: { OR: [{ email: identifier }, { username: identifier }] },
        });
        // /api/auth/callback/credentials を直接叩かれても効くように、ここで回数を数える
        const limits = loginRateLimits(user?.id ?? identifier.toLowerCase(), clientIp(request.headers));
        if (!(await consumeRateLimits(limits.all))) {
          throw new TooManyAttemptsError();
        }
        if (!user) {
          return null;
        }

        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) {
          return null;
        }

        await resetRateLimits(limits.resetOnSuccess);

        return {
          id: user.id,
          name: user.username,
          email: user.email,
          sessionVersion: user.sessionVersion,
        };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    jwt: async ({ token, user }) => {
      if (user) {
        token.id = user.id;
        token.sessionVersion = user.sessionVersion;
        return token;
      }
      if (typeof token.id !== "string") {
        return null;
      }
      // アカウント削除やパスワード変更の後は、発行済みのトークンを無効にする
      const currentVersion = await findSessionVersion(token.id);
      const tokenVersion = typeof token.sessionVersion === "number" ? token.sessionVersion : 0;
      return currentVersion === tokenVersion ? token : null;
    },
    session: async ({ session, token }) => {
      if (session.user && typeof token.id === "string") {
        session.user.id = token.id;
      }
      return session;
    },
  },
});
