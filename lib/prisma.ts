import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/app/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: ReturnType<typeof createPrismaClient> | undefined;
};

function databaseUrl(): string {
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL;
  }
  // Vercel の Preview には本番の接続情報を置かない。ビルドは通し、DBを使う操作だけを失敗させる
  if (process.env.VERCEL_ENV === "preview") {
    return "postgresql://preview-has-no-database.invalid/none";
  }
  throw new Error("DATABASE_URL is not set");
}

function createPrismaClient() {
  const adapter = new PrismaPg({ connectionString: databaseUrl() });
  // giftMemo は select で指定した時だけ読み出す(レコードごとブラウザに渡る画面があるため)
  return new PrismaClient({ adapter, omit: { trophy: { giftMemo: true } } });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
