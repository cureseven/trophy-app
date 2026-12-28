-- 贈った時のメッセージを、受け取った人が編集できる memo とは別に残す
ALTER TABLE "Trophy" ADD COLUMN "giftMemo" TEXT;

-- すでに贈られた分は元の文が残っていないので、今の memo を引き継ぐ
UPDATE "Trophy" SET "giftMemo" = "memo" WHERE "givenByUserId" IS NOT NULL;
