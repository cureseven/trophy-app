import createMiddleware from "next-intl/middleware";
// 無効になったセッションを未ログインとして扱うため、DBを確認する完全版の auth を使う
import { auth } from "@/auth";
import { routing } from "@/i18n/routing";

const handleI18nRouting = createMiddleware(routing);

export default auth((req) => handleI18nRouting(req));

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
