-- The wheel's prize email carries a claim link that applies the prize; entries sync to HubSpot.
ALTER TABLE "wheel_entries" ADD COLUMN "claimToken" TEXT;
ALTER TABLE "wheel_entries" ADD COLUMN "couponCode" TEXT;
ALTER TABLE "wheel_entries" ADD COLUMN "claimedAt" TIMESTAMP(3);
ALTER TABLE "wheel_entries" ADD COLUMN "locale" TEXT;
ALTER TABLE "wheel_entries" ADD COLUMN "hubspotSyncedAt" TIMESTAMP(3);
CREATE UNIQUE INDEX "wheel_entries_claimToken_key" ON "wheel_entries"("claimToken");
