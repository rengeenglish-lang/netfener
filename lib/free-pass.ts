import type { PlanTierCode } from "@/lib/plans";

/** Tier a free-pass coupon grants when the admin leaves it unset: Çırak opens every deneme and practice test. */
export const DEFAULT_PASS_TIER: PlanTierCode = "CIRAK";

export type PassCoupon = {
  type: string;
  isActive: boolean;
  ownerUserId: string | null;
  expiresAt: Date | null;
  maxRedemptions: number | null;
  redemptionCount: number;
  passDays: number | null;
};

/** Why this account can't use the free-pass code now, or null when it can. */
export function freePassProblem(coupon: PassCoupon | null, userId: string, alreadyUsed: boolean, now = new Date()): string | null {
  if (!coupon || !coupon.isActive) return "Kod geçersiz.";
  if (coupon.type !== "FREE_PASS" || !coupon.passDays) return "Bu bir indirim kuponu; sepette kullanabilirsin.";
  if (coupon.ownerUserId && coupon.ownerUserId !== userId) return "Bu kod başka bir hesaba ait.";
  if (coupon.expiresAt && coupon.expiresAt < now) return "Bu kodun süresi doldu.";
  if (coupon.maxRedemptions && coupon.redemptionCount >= coupon.maxRedemptions) return "Bu kodun kullanım limiti doldu.";
  if (alreadyUsed) return "Bu kodu zaten kullandın.";
  return null;
}
