-- Accounts a teacher creates in bulk must verify their email before using AP or the dashboard.
ALTER TABLE "users" ADD COLUMN "mustVerifyEmail" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "users" ADD COLUMN "createdByTeacherId" TEXT;
CREATE INDEX "users_createdByTeacherId_idx" ON "users"("createdByTeacherId");
ALTER TABLE "users" ADD CONSTRAINT "users_createdByTeacherId_fkey" FOREIGN KEY ("createdByTeacherId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
