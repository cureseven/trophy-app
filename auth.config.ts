import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const isLoggedIn = Boolean(auth?.user);
      const { pathname, origin } = request.nextUrl;
      const isAuthPage = pathname === "/login" || pathname === "/signup";

      if (!isLoggedIn && !isAuthPage) {
        return false;
      }
      if (isLoggedIn && isAuthPage) {
        return Response.redirect(new URL("/", origin));
      }
      return true;
    },
  },
} satisfies NextAuthConfig;
