import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
// 無効になったセッションを未ログインとして扱うため、DBを確認する完全版の auth を使う
import { auth } from "@/auth";
import { routing } from "@/i18n/routing";
import { resolveAdminSite } from "@/lib/admin/config";

const handleI18nRouting = createMiddleware(routing);

const handleUserRequest = auth((req) => handleI18nRouting(req)) as unknown as (
  req: NextRequest,
  event: NextFetchEvent,
) => Promise<Response>;

export default function proxy(req: NextRequest, event: NextFetchEvent) {
  const { pathname } = req.nextUrl;

  // 管理画面のドメインでは、ユーザー向けの認証や言語の振り分けを通さず app/admin を表示する。
  // ログインの確認は、app/admin のデータ取得と操作のそれぞれで行う
  if (resolveAdminSite(req.headers.get("host"))) {
    const url = req.nextUrl.clone();
    url.pathname = pathname === "/" ? "/admin" : `/admin${pathname}`;
    return NextResponse.rewrite(url);
  }

  // 通常のドメインからは管理画面を開けない
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return new NextResponse("Not Found", { status: 404 });
  }

  return handleUserRequest(req, event);
}

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
