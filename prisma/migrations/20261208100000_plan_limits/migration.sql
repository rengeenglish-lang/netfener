-- AlterTable
ALTER TABLE "group_lesson_enrollments" ADD COLUMN     "viaPlan" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "speaking_club_visits" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "day" DATE NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "speaking_club_visits_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ebook_plan_claims" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "bookSlug" TEXT NOT NULL,
    "claimedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ebook_plan_claims_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "speaking_club_visits_userId_day_key" ON "speaking_club_visits"("userId", "day");

-- CreateIndex
CREATE INDEX "ebook_plan_claims_userId_claimedAt_idx" ON "ebook_plan_claims"("userId", "claimedAt");

-- CreateIndex
CREATE UNIQUE INDEX "ebook_plan_claims_userId_bookSlug_key" ON "ebook_plan_claims"("userId", "bookSlug");

-- AddForeignKey
ALTER TABLE "speaking_club_visits" ADD CONSTRAINT "speaking_club_visits_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ebook_plan_claims" ADD CONSTRAINT "ebook_plan_claims_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

