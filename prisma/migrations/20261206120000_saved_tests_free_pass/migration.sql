-- AlterEnum
ALTER TYPE "CouponType" ADD VALUE 'FREE_PASS';

-- AlterTable
ALTER TABLE "coupons" ADD COLUMN     "passDays" INTEGER,
ADD COLUMN     "passTier" "PlanTier";

-- CreateTable
CREATE TABLE "coupon_pass_redemptions" (
    "id" TEXT NOT NULL,
    "couponId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "subscriptionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "coupon_pass_redemptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "saved_tests" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "ref" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "saved_tests_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "coupon_pass_redemptions_subscriptionId_key" ON "coupon_pass_redemptions"("subscriptionId");

-- CreateIndex
CREATE UNIQUE INDEX "coupon_pass_redemptions_couponId_userId_key" ON "coupon_pass_redemptions"("couponId", "userId");

-- CreateIndex
CREATE INDEX "saved_tests_userId_createdAt_idx" ON "saved_tests"("userId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "saved_tests_userId_ref_key" ON "saved_tests"("userId", "ref");

-- AddForeignKey
ALTER TABLE "coupon_pass_redemptions" ADD CONSTRAINT "coupon_pass_redemptions_couponId_fkey" FOREIGN KEY ("couponId") REFERENCES "coupons"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "coupon_pass_redemptions" ADD CONSTRAINT "coupon_pass_redemptions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "coupon_pass_redemptions" ADD CONSTRAINT "coupon_pass_redemptions_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "plan_subscriptions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "saved_tests" ADD CONSTRAINT "saved_tests_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

