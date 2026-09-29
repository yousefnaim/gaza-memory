-- CreateEnum
CREATE TYPE "Role" AS ENUM ('WITNESS', 'JOURNALIST', 'ADMIN');

-- CreateEnum
CREATE TYPE "JournalistStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "MediaAffiliation" AS ENUM ('INSTITUTION', 'FREELANCE');

-- CreateEnum
CREATE TYPE "JournalistSpecialty" AS ENUM ('FIELD_REPORTER', 'DOCUMENTATION_RESEARCHER');

-- CreateEnum
CREATE TYPE "JournalistReviewEvent" AS ENUM ('SUBMITTED', 'RESUBMITTED', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "UploadStatus" AS ENUM ('TEMP', 'ATTACHED');

-- CreateTable
CREATE TABLE "user" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "image" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "role" "Role",
    "preferredLocale" TEXT NOT NULL DEFAULT 'ar',
    "termsAcceptedAt" TIMESTAMP(3),
    "termsVersion" TEXT,
    "disabledAt" TIMESTAMP(3),
    "disabledReason" TEXT,

    CONSTRAINT "user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "session" (
    "id" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "token" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "userId" TEXT NOT NULL,

    CONSTRAINT "session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "account" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "accessToken" TEXT,
    "refreshToken" TEXT,
    "idToken" TEXT,
    "accessTokenExpiresAt" TIMESTAMP(3),
    "refreshTokenExpiresAt" TIMESTAMP(3),
    "scope" TEXT,
    "password" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "verification" (
    "id" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "verification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "journalist_profile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "affiliation" "MediaAffiliation" NOT NULL,
    "specialty" "JournalistSpecialty" NOT NULL,
    "credentialUploadId" TEXT NOT NULL,
    "status" "JournalistStatus" NOT NULL DEFAULT 'PENDING',
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMP(3),
    "rejectionReason" TEXT,
    "reviewedById" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "journalist_profile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "journalist_review" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "event" "JournalistReviewEvent" NOT NULL,
    "fromStatus" "JournalistStatus",
    "toStatus" "JournalistStatus" NOT NULL,
    "reason" TEXT,
    "actorId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "journalist_review_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "credential_upload" (
    "id" TEXT NOT NULL,
    "pathname" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "contentType" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "uploadSessionHash" TEXT NOT NULL,
    "status" "UploadStatus" NOT NULL DEFAULT 'TEMP',
    "userId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "attachedAt" TIMESTAMP(3),

    CONSTRAINT "credential_upload_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "password_reset_grant" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "password_reset_grant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "throttle_window" (
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL,
    "windowStart" TIMESTAMP(3) NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "throttle_window_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_email_key" ON "user"("email");

-- CreateIndex
CREATE UNIQUE INDEX "session_token_key" ON "session"("token");

-- CreateIndex
CREATE INDEX "session_userId_idx" ON "session"("userId");

-- CreateIndex
CREATE INDEX "account_userId_idx" ON "account"("userId");

-- CreateIndex
CREATE INDEX "verification_identifier_idx" ON "verification"("identifier");

-- CreateIndex
CREATE UNIQUE INDEX "journalist_profile_userId_key" ON "journalist_profile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "journalist_profile_credentialUploadId_key" ON "journalist_profile"("credentialUploadId");

-- CreateIndex
CREATE INDEX "journalist_profile_status_submittedAt_idx" ON "journalist_profile"("status", "submittedAt");

-- CreateIndex
CREATE INDEX "journalist_review_profileId_createdAt_idx" ON "journalist_review"("profileId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "credential_upload_pathname_key" ON "credential_upload"("pathname");

-- CreateIndex
CREATE INDEX "credential_upload_status_createdAt_idx" ON "credential_upload"("status", "createdAt");

-- CreateIndex
CREATE INDEX "credential_upload_uploadSessionHash_idx" ON "credential_upload"("uploadSessionHash");

-- CreateIndex
CREATE UNIQUE INDEX "password_reset_grant_tokenHash_key" ON "password_reset_grant"("tokenHash");

-- CreateIndex
CREATE INDEX "password_reset_grant_expiresAt_idx" ON "password_reset_grant"("expiresAt");

-- CreateIndex
CREATE INDEX "throttle_window_expiresAt_idx" ON "throttle_window"("expiresAt");

-- AddForeignKey
ALTER TABLE "session" ADD CONSTRAINT "session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "account" ADD CONSTRAINT "account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journalist_profile" ADD CONSTRAINT "journalist_profile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journalist_profile" ADD CONSTRAINT "journalist_profile_credentialUploadId_fkey" FOREIGN KEY ("credentialUploadId") REFERENCES "credential_upload"("id") ON DELETE NO ACTION ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journalist_profile" ADD CONSTRAINT "journalist_profile_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journalist_review" ADD CONSTRAINT "journalist_review_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "journalist_profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "journalist_review" ADD CONSTRAINT "journalist_review_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "credential_upload" ADD CONSTRAINT "credential_upload_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "password_reset_grant" ADD CONSTRAINT "password_reset_grant_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
