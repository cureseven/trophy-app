import type { NextAuthConfig } from "next-auth";
import { routing } from "@/i18n/routing";

function stripLocalePrefix(pathname: string): { locale: string; path: string } {
  for (const locale of routing.locales) {
    if (locale === routing.defaultLocale) {
      continue;
    }
    if (pathname === `/${locale}` || pathname.startsWith(`/${locale}/`)) {
      return { locale, path: pathname.slice(`/${locale}`.length) || "/" };
    }
  }
  return { locale: routing.defaultLocale, path: pathname };
}

export const authConfig = {
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const isLoggedIn = Boolean(auth?.user);
      const { pathname, origin } = request.nextUrl;
      const { locale, path } = stripLocalePrefix(pathname);
      const isAuthPage = path === "/login" || path === "/signup";
      // A single path segment other than the authenticated-only static
      // routes is a public profile page (e.g. "/gomisleep").
      const isProfilePage = /^\/[^/]+$/.test(path) && path !== "/settings" && path !== "/trophies";
      const isPublicPage = isAuthPage || path === "/" || isProfilePage;
      const localePrefix = locale === routing.defaultLocale ? "" : `/${locale}`;

      if (!isLoggedIn && !isPublicPage) {
        return Response.redirect(new URL(`${localePrefix}/login`, origin));
      }
      if (isLoggedIn && isAuthPage) {
        return Response.redirect(new URL(`${localePrefix}/`, origin));
      }
      return true;
    },
  },
} satisfies NextAuthConfig;
