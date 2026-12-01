import "server-only";

/** Enough verified course data for public prices to match the checkout eligibility rule. */
export const coursePricingSelect = {
  deliveryFormat: true,
  curriculumKey: true,
  isSpeakingClub: true,
  _count: { select: { liveSessions: { where: { cancelled: false } } } },
} as const;
