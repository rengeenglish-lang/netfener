import { DECEMBER_PROMOTION } from "./december-promotion";
import { planAllows, type PlanTierCode } from "./plans";

/** The offer purchased, rather than today's date, determines this subscription's live perks. */
export function planIncludesLiveLessons(tier: PlanTierCode | null | undefined, checkoutConsent: unknown) {
  if (!planAllows(tier, "LIVE_LESSON_PERKS")) return false;
  if (!checkoutConsent || typeof checkoutConsent !== "object" || Array.isArray(checkoutConsent)) return true;
  const promotion = (checkoutConsent as Record<string, unknown>).promotion;
  if (!promotion || typeof promotion !== "object" || Array.isArray(promotion)) return true;
  const offer = promotion as Record<string, unknown>;
  // Older purchases retain the terms shown when bought, including older December orders.
  return !(offer.id === DECEMBER_PROMOTION.id && offer.liveLessonsExcluded === true);
}
