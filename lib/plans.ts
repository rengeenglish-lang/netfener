/**
 * Deneme Sınavı plans — the single source of truth for what each tier unlocks. Every site-wide
 * access check (server/services/plans.service.ts) and every plan card reads from here, so the
 * bullets a student pays for and what the code actually enforces can't drift apart.
 */

export const PLAN_TIERS = ["BASLANGIC", "CIRAK", "UZMAN"] as const;
export type PlanTierCode = (typeof PLAN_TIERS)[number];

export const PLAN_RANK: Record<PlanTierCode, number> = { BASLANGIC: 1, CIRAK: 2, UZMAN: 3 };

/**
 * Gold: an add-on next to the exam plans above, not a step on their ladder. It lets one account
 * follow several ESOL (Cambridge English) levels at once; without it an account has one ESOL level.
 */
export const FAMILY_TIER = "AILE" as const;
export type AnyPlanTier = PlanTierCode | typeof FAMILY_TIER;
export const isExamTier = (tier: string | null | undefined): tier is PlanTierCode => (PLAN_TIERS as readonly string[]).includes(tier ?? "");

export type PlanFeature =
  /** Online Deneme Sınavları — Başlangıç is capped at BASLANGIC_MOCK_EXAM_LIMIT starts. */
  | "MOCK_EXAMS"
  /** Unlimited Deneme Sınavı starts. */
  | "UNLIMITED_MOCK_EXAMS"
  | "KONU_ANLATIMI"
  | "PRACTICE_QUESTIONS"
  /** Plan-included e-books/extra materials without a separate purchase. */
  | "FREE_MATERIALS"
  /** Premium's free konuşma kulübü, sistematik canlı ders and seçmeli canlı ders. */
  | "LIVE_LESSON_PERKS";

// Sözlük, Thesaurus, Kelime Motoru and İlerleme are open to every member, so they need no feature here.
// E-books are no longer free with a plan: Premium reads two a month online (PLAN_LIMITS.ebooks); PDFs and
// print copies are always bought separately. Live lessons are a monthly allowance (PLAN_LIMITS.liveLessons).
const FEATURES: Record<PlanTierCode, PlanFeature[]> = {
  BASLANGIC: ["MOCK_EXAMS", "KONU_ANLATIMI", "PRACTICE_QUESTIONS"],
  CIRAK: ["MOCK_EXAMS", "UNLIMITED_MOCK_EXAMS", "KONU_ANLATIMI", "PRACTICE_QUESTIONS"],
  UZMAN: ["MOCK_EXAMS", "UNLIMITED_MOCK_EXAMS", "KONU_ANLATIMI", "PRACTICE_QUESTIONS"],
};

/** Monthly allowances (calendar month, Istanbul-agnostic UTC). Infinity = unlimited, 0 = not included. */
export type PlanLimits = {
  /** Single group-lesson sessions booked with the plan instead of a paid course. */
  liveLessons: number;
  /** Days in the Speaking Club room. */
  speakingClub: number;
  /** Writing checks (yazma kontrol). */
  writingChecks: number;
  /** Speaking tests checked and scored by a teacher (konuşma kontrol ve puanlama). */
  speakingChecks: number;
  /** E-books opened for free online reading. */
  ebooks: number;
};
export type LimitKey = keyof PlanLimits;

const NONE_LIMITS: PlanLimits = { liveLessons: 0, speakingClub: 0, writingChecks: 0, speakingChecks: 0, ebooks: 0 };

export const PLAN_LIMITS: Record<PlanTierCode | "NONE", PlanLimits> = {
  NONE: NONE_LIMITS,
  BASLANGIC: NONE_LIMITS,
  CIRAK: { liveLessons: 2, speakingClub: 2, writingChecks: 2, speakingChecks: 2, ebooks: 0 },
  UZMAN: { liveLessons: 4, speakingClub: 4, writingChecks: Infinity, speakingChecks: Infinity, ebooks: 2 },
};

/** Gold: every profile in the family gets the Premium allowances. */
export const FAMILY_LIMITS: PlanLimits = PLAN_LIMITS.UZMAN;

/** A profile's allowance: the best of its exam plan and, when it runs, the Gold. */
export function limitFor(tier: PlanTierCode | null | undefined, family: boolean, key: LimitKey): number {
  return Math.max(PLAN_LIMITS[tier ?? "NONE"][key], family ? FAMILY_LIMITS[key] : 0);
}

/**
 * Ücretsiz plan, for life: one Speaking Club session and one live lesson (held once five learners have
 * joined). These apply whenever the profile's plan has no monthly allowance for them (no plan, Başlangıç).
 */
export const FREE_LIFETIME: Partial<Record<LimitKey, number>> = { liveLessons: 1, speakingClub: 1 };
export const FREE_LIVE_LESSON_MIN_LEARNERS = 5;

export const LIMIT_LABELS: Record<LimitKey, string> = {
  liveLessons: "canlı ders",
  speakingClub: "Speaking Club oturumu",
  writingChecks: "yazma kontrolü",
  speakingChecks: "konuşma sınavı kontrolü",
  ebooks: "e-kitap",
};

export const BASLANGIC_MOCK_EXAM_LIMIT = 10;

/** Plan lengths when a PLAN product has no accessMonths set: every paid plan is monthly. */
export const DEFAULT_ACCESS_MONTHS: Record<AnyPlanTier, number> = { BASLANGIC: 1, CIRAK: 1, UZMAN: 1, AILE: 1 };

export function planAllows(tier: PlanTierCode | null | undefined, feature: PlanFeature): boolean {
  return Boolean(tier && FEATURES[tier].includes(feature));
}

/** The cheapest tier that unlocks a feature — what an upgrade prompt should point at. */
export function minimumTierFor(feature: PlanFeature): PlanTierCode {
  return PLAN_TIERS.find((tier) => FEATURES[tier].includes(feature)) ?? "UZMAN";
}

export const PLAN_NAMES: Record<PlanTierCode, string> = { BASLANGIC: "Başlangıç", CIRAK: "Pro", UZMAN: "Premium" };
export const ANY_PLAN_NAMES: Record<AnyPlanTier, string> = { ...PLAN_NAMES, AILE: "Gold" };

/** What Gold unlocks for the owner and every member profile: everything Premium does. */
export const FAMILY_FEATURES: PlanFeature[] = FEATURES.UZMAN;

/** Gold is priced per person (the account owner counts as one) and covers as many people as paid for. */
export const FAMILY_MIN_PEOPLE = 2;
export const FAMILY_MAX_PEOPLE = 12;

export const FAMILY_CARD_COPY = {
  tagline: "Aile ve arkadaşlar için: Premium planın tüm özellikleri, her kişiye",
  bullets: [
    "Premium planın tüm özellikleri, her aile üyesine ayrı",
    "İstediğin kadar aile üyesi: kişi başına ücretlendirilir",
    "Her aile üyesinin kendi paneli ve gelişim raporu",
    "Birden fazla sınav (ESOL, IELTS, TOEFL, YDS, YÖKDİL)",
    "Ayda 4 canlı ders ve 4 Speaking Club oturumu (kişi başı)",
    "Sınırsız yazma ve konuşma kontrolü",
    "Ayda 2 e-kitap ücretsiz online okuma",
    "Aylık erişim",
  ],
};

/** Ücretsiz plan: every account, for life. */
export const FREE_CARD_COPY = {
  tagline: "Her üyeye ömür boyu",
  bullets: [
    "Konu anlatımı: seçtiğin sınavın ilk konusu",
    "Her sınavın ilk denemesi",
    "1 canlı ders (5 kişilik katılım sayısına ulaşınca yapılır)",
    "1 Speaking Club oturumu",
    "Sözlük, Thesaurus ve Kelime Motoru",
    "Ücretsiz kaynaklar",
    "Ömür boyu erişim",
  ],
};

export const PLAN_CARD_COPY: Record<PlanTierCode, { tagline: string; bullets: string[] }> = {
  BASLANGIC: {
    tagline: "Konu, pratik ve denemelerle başlamak için",
    bullets: [
      "Konu anlatımı",
      "Pratik sorular",
      "10 deneme",
      "Sözlük, Thesaurus ve Kelime Motoru",
      "İlerleme raporu",
      "Ücretsiz plandaki 1 canlı ders ve 1 Speaking Club hakkı korunur",
      "Yazma ve konuşma kontrolü dahil değildir",
      "Aylık erişim",
    ],
  },
  CIRAK: {
    tagline: "Düzenli çalışan öğrenciler için",
    bullets: [
      "Konu anlatımı, pratik sorular ve tüm denemeler",
      "Sözlük, Thesaurus ve Kelime Motoru",
      "Ayda 2 canlı ders",
      "Ayda 2 Speaking Club oturumu",
      "Ayda 2 yazma kontrolü",
      "Ayda 2 konuşma sınavı kontrolü ve puanlama",
      "İlerleme raporu",
      "Aylık erişim",
    ],
  },
  UZMAN: {
    tagline: "Hedefine canlı derslerle ulaşmak isteyenler için",
    bullets: [
      "Konu anlatımı, pratik sorular ve tüm denemeler",
      "Sözlük, Thesaurus ve Kelime Motoru",
      "Ayda 4 canlı ders",
      "Ayda 4 Speaking Club oturumu",
      "Sınırsız yazma kontrolü",
      "Sınırsız konuşma sınavı kontrolü ve puanlama",
      "Ayda 2 e-kitap ücretsiz online okuma (PDF ve basılı kitap ayrıca satın alınır)",
      "İlerleme raporu",
      "Aylık erişim",
    ],
  },
};

export const PLAN_PERK_LABELS = {
  SPEAKING_CLUB: "Konuşma kulübü (1 ay)",
  SYSTEMATIC_LIVE: "Sistematik canlı ders (1 ay)",
  ELECTIVE_LIVE: "İstediğin canlı ders (1 ay)",
} as const;
export type PlanPerkCode = keyof typeof PLAN_PERK_LABELS;

/**
 * Which Premium perk a live course can be claimed with, most specific first: a konuşma kulübü
 * uses the SPEAKING_CLUB perk, a hazırlık grubu the SYSTEMATIC_LIVE one, and ELECTIVE_LIVE
 * ("istediğin canlı ders") covers any live course as the fallback.
 */
export function perkCandidatesForCourse(course: { isSpeakingClub: boolean; category: string }): PlanPerkCode[] {
  if (course.isSpeakingClub) return ["SPEAKING_CLUB", "ELECTIVE_LIVE"];
  if (course.category === "PREP_GROUP") return ["SYSTEMATIC_LIVE", "ELECTIVE_LIVE"];
  return ["ELECTIVE_LIVE"];
}

/**
 * Adds calendar months, clamping to the target month's last day (31 Ocak + 1 ay = 28/29 Şubat),
 * so a "1 aylık" period is 30 or 31 days depending on the month rather than a flat 30.
 */
export function addMonths(date: Date, months: number): Date {
  const result = new Date(date.getTime());
  const day = result.getUTCDate();
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate();
  result.setUTCDate(Math.min(day, lastDay));
  return result;
}

// ---------------------------------------------------------------------------------------------
// English copy for the site in English (same shapes as the Turkish copy above)
// ---------------------------------------------------------------------------------------------

export const PLAN_NAMES_EN: Record<PlanTierCode, string> = { BASLANGIC: "Starter", CIRAK: "Pro", UZMAN: "Premium" };
export const ANY_PLAN_NAMES_EN: Record<AnyPlanTier, string> = { ...PLAN_NAMES_EN, AILE: "Gold" };

export const LIMIT_LABELS_EN: Record<LimitKey, string> = {
  liveLessons: "live lesson",
  speakingClub: "Speaking Club session",
  writingChecks: "writing check",
  speakingChecks: "speaking exam check",
  ebooks: "e-book",
};

export const FAMILY_CARD_COPY_EN: typeof FAMILY_CARD_COPY = {
  tagline: "For family and friends: everything in Premium, for each person",
  bullets: [
    "Everything in Premium, separately for each family member",
    "As many family members as you like: priced per person",
    "Each family member has their own dashboard and progress report",
    "More than one exam (ESOL, IELTS, TOEFL, YDS, YÖKDİL)",
    "4 live lessons and 4 Speaking Club sessions a month (per person)",
    "Unlimited writing and speaking checks",
    "2 e-books a month to read online for free",
    "Monthly access",
  ],
};

export const FREE_CARD_COPY_EN: typeof FREE_CARD_COPY = {
  tagline: "For every member, for life",
  bullets: [
    "Lessons: the first topic of the exam you choose",
    "The first mock of every exam",
    "1 live lesson (held once 5 learners have joined)",
    "1 Speaking Club session",
    "Dictionary, Thesaurus and Vocabulary Engine",
    "Free resources",
    "Lifetime access",
  ],
};

export const PLAN_CARD_COPY_EN: typeof PLAN_CARD_COPY = {
  BASLANGIC: {
    tagline: "To get started with lessons, practice and mocks",
    bullets: [
      "Lessons",
      "Practice questions",
      "10 mocks",
      "Dictionary, Thesaurus and Vocabulary Engine",
      "Progress report",
      "You keep the free plan’s 1 live lesson and 1 Speaking Club session",
      "Writing and speaking checks are not included",
      "Monthly access",
    ],
  },
  CIRAK: {
    tagline: "For students who study regularly",
    bullets: [
      "Lessons, practice questions and every mock",
      "Dictionary, Thesaurus and Vocabulary Engine",
      "2 live lessons a month",
      "2 Speaking Club sessions a month",
      "2 writing checks a month",
      "2 speaking exam checks with scoring a month",
      "Progress report",
      "Monthly access",
    ],
  },
  UZMAN: {
    tagline: "For those who want to reach their goal with live lessons",
    bullets: [
      "Lessons, practice questions and every mock",
      "Dictionary, Thesaurus and Vocabulary Engine",
      "4 live lessons a month",
      "4 Speaking Club sessions a month",
      "Unlimited writing checks",
      "Unlimited speaking exam checks with scoring",
      "2 e-books a month to read online for free (PDF and printed books are bought separately)",
      "Progress report",
      "Monthly access",
    ],
  },
};

export const PLAN_PERK_LABELS_EN: Record<PlanPerkCode, string> = {
  SPEAKING_CLUB: "Speaking club (1 month)",
  SYSTEMATIC_LIVE: "Systematic live lesson (1 month)",
  ELECTIVE_LIVE: "Live lesson of your choice (1 month)",
};

/** The plan names and card copy in the site language. */
export function planCopy(locale: "tr" | "en") {
  return locale === "en"
    ? { names: PLAN_NAMES_EN, anyNames: ANY_PLAN_NAMES_EN, limits: LIMIT_LABELS_EN, free: FREE_CARD_COPY_EN, cards: PLAN_CARD_COPY_EN, family: FAMILY_CARD_COPY_EN, perks: PLAN_PERK_LABELS_EN }
    : { names: PLAN_NAMES, anyNames: ANY_PLAN_NAMES, limits: LIMIT_LABELS, free: FREE_CARD_COPY, cards: PLAN_CARD_COPY, family: FAMILY_CARD_COPY, perks: PLAN_PERK_LABELS as Record<PlanPerkCode, string> };
}
