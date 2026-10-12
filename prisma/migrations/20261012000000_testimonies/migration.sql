-- CreateEnum
CREATE TYPE "TestimonyStatus" AS ENUM ('DRAFT', 'PUBLISHED');

-- CreateTable
CREATE TABLE "testimony" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "excerpt" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "image" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "event" TEXT NOT NULL,
    "governorate" TEXT NOT NULL,
    "place" TEXT NOT NULL,
    "occurredAt" TIMESTAMP(3) NOT NULL,
    "durationSec" INTEGER,
    "views" INTEGER NOT NULL DEFAULT 0,
    "verification" TEXT NOT NULL DEFAULT 'verified',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "fromJournalist" BOOLEAN NOT NULL DEFAULT false,
    "authorName" TEXT NOT NULL,
    "status" "TestimonyStatus" NOT NULL DEFAULT 'PUBLISHED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "testimony_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bookmark" (
    "userId" TEXT NOT NULL,
    "testimonyId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bookmark_pkey" PRIMARY KEY ("userId","testimonyId")
);

-- CreateIndex
CREATE INDEX "testimony_status_occurredAt_idx" ON "testimony"("status", "occurredAt");

-- CreateIndex
CREATE INDEX "testimony_status_governorate_idx" ON "testimony"("status", "governorate");

-- CreateIndex
CREATE INDEX "testimony_status_type_idx" ON "testimony"("status", "type");

-- CreateIndex
CREATE INDEX "testimony_status_featured_idx" ON "testimony"("status", "featured");

-- CreateIndex
CREATE INDEX "bookmark_testimonyId_idx" ON "bookmark"("testimonyId");

-- AddForeignKey
ALTER TABLE "bookmark" ADD CONSTRAINT "bookmark_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bookmark" ADD CONSTRAINT "bookmark_testimonyId_fkey" FOREIGN KEY ("testimonyId") REFERENCES "testimony"("id") ON DELETE CASCADE ON UPDATE CASCADE;

