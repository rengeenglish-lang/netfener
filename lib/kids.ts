/**
 * Çocuk Alanı: the kids' area for Pre A1 Starters, A1 Movers and A2 Flyers learners.
 * Its score is the shields they earn on Cambridge papers; every 10 shields is a new journey level.
 */
export const KIDS_HOME = "/cocuk";
export const KIDS_LEVELS = ["starters", "movers", "flyers"] as const;
export const SHIELDS_PER_LEVEL = 10;

/** Illustrations for Çocuk Alanı (made with Gemini for Netfener): one character per level, the hero and the achievement scene. */
export const KIDS_ART = {
  hero: "/images/kids/hero.webp",
  achievement: "/images/kids/achievement.webp",
  starters: "/images/kids/starters.webp",
  movers: "/images/kids/movers.webp",
  flyers: "/images/kids/flyers.webp",
} as const;

export const levelArt = (level: string) => (level === "starters" || level === "movers" || level === "flyers" ? KIDS_ART[level] : KIDS_ART.hero);

/** True for a saved ref of a young learners' (Starters / Movers / Flyers) Cambridge set or single test. */
export const isKidsRef = (ref: string) => /^cambridge:(starters|movers|flyers)(-\d+)?$/.test(ref);

/** True for any saved Cambridge set or test: adding one takes the learner to Çocuk Alanı, where all their Cambridge sets live. */
export const isCambridgeRef = (ref: string) => /^cambridge:[a-z]+(-\d+)?$/.test(ref);

export const isKidsLevel = (level: string) => (KIDS_LEVELS as readonly string[]).includes(level);

/** Journey level from all shields earned so far, with progress towards the next level. */
export function kidJourney(totalShields: number) {
  const level = Math.floor(totalShields / SHIELDS_PER_LEVEL) + 1;
  const into = totalShields % SHIELDS_PER_LEVEL;
  return { level, progress: into / SHIELDS_PER_LEVEL, toNext: SHIELDS_PER_LEVEL - into };
}
