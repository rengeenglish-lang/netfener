/**
 * The free preview of paid study material: the first PREVIEW_ITEMS topics of an exam's lessons and
 * the first PREVIEW_ITEMS practice tests of a shelf. Opening anything past them leads to the plans.
 */
export const PREVIEW_ITEMS = 2;
export const PLANS_HREF = "/planlar";

/** Plans page, remembering what the learner was trying to open. */
export const plansHrefFor = (from: string) => `${PLANS_HREF}?from=${encodeURIComponent(from)}`;
