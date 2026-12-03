-- AlterTable
ALTER TABLE "Book" ADD COLUMN "totalCopies" INTEGER NOT NULL DEFAULT 1;

-- AlterTable (existing rows get an empty placeholder that can never match a bcrypt hash; re-run the seed to set real passwords)
ALTER TABLE "User" ADD COLUMN "password" TEXT NOT NULL DEFAULT '';
ALTER TABLE "User" ALTER COLUMN "password" DROP DEFAULT;
