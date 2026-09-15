-- AlterTable
ALTER TABLE "Trophy" ADD COLUMN     "givenByUserId" TEXT;

-- AddForeignKey
ALTER TABLE "Trophy" ADD CONSTRAINT "Trophy_givenByUserId_fkey" FOREIGN KEY ("givenByUserId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
