-- Registered users may spin the wheel again (renewing or upgrading), so an email can have several
-- entries; the one-spin-per-email rule now lives in wheel.service for guests only.
DROP INDEX "wheel_entries_email_key";
DROP INDEX "wheel_entries_normalizedEmail_key";
ALTER TABLE "wheel_entries" ADD COLUMN "userId" TEXT;
CREATE INDEX "wheel_entries_email_idx" ON "wheel_entries"("email");
CREATE INDEX "wheel_entries_normalizedEmail_idx" ON "wheel_entries"("normalizedEmail");
CREATE INDEX "wheel_entries_userId_idx" ON "wheel_entries"("userId");
