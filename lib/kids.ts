/**
 * Çocuk Alanı: the kids' area for Pre A1 Starters, A1 Movers and A2 Flyers learners.
 * Its score is the shields they earn on Cambridge papers; every 10 shields is a new journey level.
 */
export const KIDS_HOME = "/cocuk";
export const KIDS_LEVELS = ["starters", "movers", "flyers"] as const;
export const SHIELDS_PER_LEVEL = 10;

/** True for a saved-test ref of a young learners' (Starters / Movers / Flyers) Cambridge test. */
export const isKidsRef = (ref: string) => /^cambridge:(starters|movers|flyers)-\d+$/.test(ref);

export const isKidsLevel = (level: string) => (KIDS_LEVELS as readonly string[]).includes(level);

/** Journey level from all shields earned so far, with progress towards the next level. */
export function kidJourney(totalShields: number) {
  const level = Math.floor(totalShields / SHIELDS_PER_LEVEL) + 1;
  const into = totalShields % SHIELDS_PER_LEVEL;
  return { level, progress: into / SHIELDS_PER_LEVEL, toNext: SHIELDS_PER_LEVEL - into };
}
