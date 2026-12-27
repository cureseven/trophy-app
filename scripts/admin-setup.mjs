// 管理画面の最初のパスキーを登録するリンクを発行する(10分間・1回だけ有効)
//   npm run admin:setup             本番(admin.trophy.cureseven.tokyo)用
//   npm run admin:setup -- --local  開発(admin.localhost)用
import "dotenv/config";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import pg from "pg";

const local = process.argv.includes("--local");
const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DIRECT_URL か DATABASE_URL を設定してください");
}

const token = randomBytes(32).toString("base64url");
const tokenHash = createHash("sha256").update(token).digest("hex");
const client = new pg.Client({ connectionString });
await client.connect();
try {
  // Prisma の DateTime は UTC で保存されるので、DB 側の時刻を UTC にそろえる
  await client.query(
    `INSERT INTO "AdminSetupToken" ("id", "expiresAt") VALUES ($1, (now() AT TIME ZONE 'utc') + interval '10 minutes')`,
    [tokenHash],
  );
  await client.query(
    `INSERT INTO "AdminAuditLog" ("id", "action", "target") VALUES ($1, 'setup-link.create', $2)`,
    [randomUUID(), local ? "local" : "production"],
  );
} finally {
  await client.end();
}

// トークンは # の後ろに置く(サーバーのアクセスログに残らない)
const origin = local ? "http://admin.localhost:3002" : "https://admin.trophy.cureseven.tokyo";
console.log(`DB: ${new URL(connectionString).hostname}`);
console.log(`10分以内に開いてパスキーを登録してください:\n${origin}/setup#${token}`);
