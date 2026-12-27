// proxy.ts からも読むので server-only にしない

const PRODUCTION_ADMIN_HOST = "admin.trophy.cureseven.tokyo";
// 開発時は http://admin.localhost:<port> で開く
const DEV_ADMIN_HOSTNAME = "admin.localhost";

export type AdminSite = { rpID: string; origin: string };

/** 管理画面のドメインなら、パスキーの検証に使う値を返す。それ以外は null */
export function resolveAdminSite(host: string | null): AdminSite | null {
  if (host === PRODUCTION_ADMIN_HOST) {
    return { rpID: PRODUCTION_ADMIN_HOST, origin: `https://${PRODUCTION_ADMIN_HOST}` };
  }
  if (process.env.NODE_ENV !== "production" && host?.split(":")[0] === DEV_ADMIN_HOSTNAME) {
    return { rpID: DEV_ADMIN_HOSTNAME, origin: `http://${host}` };
  }
  return null;
}
