-- AlterTable
ALTER TABLE "user" ADD COLUMN     "allowContact" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "bio" TEXT,
ADD COLUMN     "deletionRequestedAt" TIMESTAMP(3),
ADD COLUMN     "location" TEXT,
ADD COLUMN     "phone" TEXT,
ADD COLUMN     "profileVisible" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "showName" BOOLEAN NOT NULL DEFAULT true;

