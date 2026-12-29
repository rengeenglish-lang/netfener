import "server-only";
import { isAdmin } from "@/lib/roles";
import { TRACKS, denemeNo } from "@/lib/online-denemeler/tracks";
import { cache } from "react";
import { db, type TransactionClient } from "@/server/db";
import {
  BASLANGIC_MOCK_EXAM_LIMIT,
  DEFAULT_ACCESS_MONTHS,
  FAMILY_MIN_PEOPLE,
  FAMILY_TIER,
  PLAN_RANK,
  PLAN_TIERS,
  addMonths,
  perkCandidatesForCourse,
  planAllows,
  FAMILY_FEATURES,
  type PlanFeature,
  type PlanPerkCode,
  type AnyPlanTier,
  type PlanTierCode,
} from "@/lib/plans";
import { nextPaidThrough } from "@/lib/billing";
import { notify } from "@/server/services/notifications.service";

export type ActivePlan = { subscriptionId: string; tier: PlanTierCode; startsAt: Date; expiresAt: Date };

/** Whose plans apply: a family member profile uses the plans of the account that owns it. */
export const planHolderId = cache(async (userId: string) => {
  const row = await db.user.findUnique({ where: { id: userId }, select: { familyOwnerId: true } });
  return row?.familyOwnerId ?? userId;
});

/** The student's best currently-running plan (highest tier; latest expiry breaks ties). */
export const getActivePlan = cache(async (profileId: string): Promise<ActivePlan | null> => {
  const userId = await planHolderId(profileId);
  const now = new Date();
  // Only the exam plans compete here; the Gold is an add-on read by getFamilyPlan.
  const subs = await db.planSubscription.findMany({
    where: { userId, status: "ACTIVE", startsAt: { lte: now }, expiresAt: { gt: now }, tier: { in: [...PLAN_TIERS] } },
  });
  const best = subs
    .map((s) => ({ ...s, tier: s.tier as PlanTierCode }))
    .sort((a, b) => PLAN_RANK[b.tier] - PLAN_RANK[a.tier] || b.expiresAt.getTime() - a.expiresAt.getTime())[0];
  return best ? { subscriptionId: best.id, tier: best.tier, startsAt: best.startsAt, expiresAt: best.expiresAt } : null;
});

/** The running Gold, if any (latest expiry). */
export const getFamilyPlan = cache(async (profileId: string) => {
  const userId = await planHolderId(profileId);
  const now = new Date();
  return db.planSubscription.findFirst({
    where: { userId, tier: FAMILY_TIER, status: "ACTIVE", startsAt: { lte: now }, expiresAt: { gt: now } },
    orderBy: { expiresAt: "desc" },
    select: { id: true, expiresAt: true },
  });
});

/** People covered by the running Gold plans (owner included); 0 without one. */
export async function familySeats(profileId: string) {
  const userId = await planHolderId(profileId);
  const now = new Date();
  const rows = await db.planSubscription.findMany({ where: { userId, tier: FAMILY_TIER, status: "ACTIVE", startsAt: { lte: now }, expiresAt: { gt: now } }, select: { seats: true } });
  return rows.reduce((n, r) => n + r.seats, 0);
}

export type PlanAccess = {
  plan: ActivePlan | null;
  /** Teachers/admins see everything so they can review content without buying a plan. */
  isStaff: boolean;
  can: (feature: PlanFeature) => boolean;
};

export async function getPlanAccess(user: { id: string; role: string } | null): Promise<PlanAccess> {
  if (!user) return { plan: null, isStaff: false, can: () => false };
  const isStaff = isAdmin(user.role) || user.role === "TEACHER";
  const [plan, family] = await Promise.all([getActivePlan(user.id), getFamilyPlan(user.id)]);
  return { plan, isStaff, can: (feature) => isStaff || planAllows(plan?.tier, feature) || (Boolean(family) && FAMILY_FEATURES.includes(feature)) };
}

/**
 * How many more Deneme Sınavları a Başlangıç student may start in the current plan period
 * (null = unlimited). Resuming an in-progress deneme never counts — only brand-new starts do.
 */
export async function remainingMockExamStarts(userId: string, access: PlanAccess): Promise<number | null> {
  if (access.can("UNLIMITED_MOCK_EXAMS")) return null;
  if (!access.plan) return 0;
  // Online YDS denemeleri draw from the same allowance as the classic mock exams.
  const since = { gte: access.plan.startsAt };
  const [classic, online] = await Promise.all([
    db.diagnosticAttempt.count({ where: { userId, kind: "MOCK_EXAM", startedAt: since } }),
    // The free YDS denemeler (1–5) do not use up the plan allowance.
    db.onlineDenemeAttempt.count({ where: { userId, startedAt: since, denemeNo: { notIn: TRACKS.map((t) => denemeNo(t, 1)) } } }),
  ]);
  const used = classic + online;
  return Math.max(0, BASLANGIC_MOCK_EXAM_LIMIT - used);
}

export function listPlanProducts() {
  return db.product.findMany({
    where: { category: "PLAN", isPublished: true, planTier: { not: null } },
    orderBy: [{ displayOrder: "asc" }, { createdAt: "asc" }],
  });
}

/**
 * Called from markOrderPaid's transaction. Buying the tier you already hold extends it from its
 * current end date (no lost days); any other tier starts today and runs alongside — getActivePlan
 * always picks the highest one, so upgrading takes effect immediately.
 */
export async function grantPlanForOrderItem(
  tx: TransactionClient,
  userId: string,
  orderItem: { id: string; quantity: number },
  product: { planTier: AnyPlanTier | null; accessMonths: number | null },
) {
  if (!product.planTier) return null;
  // Buying a plan is choosing one.
  await tx.user.updateMany({ where: { id: userId, planChosenAt: null }, data: { planChosenAt: new Date() } });
  const existing = await tx.planSubscription.findUnique({ where: { orderItemId: orderItem.id } });
  if (existing) return existing;

  const now = new Date();
  // Gold: the quantity is the number of people covered, not extra months; it starts today.
  if (product.planTier === FAMILY_TIER) {
    const seats = Math.max(FAMILY_MIN_PEOPLE, orderItem.quantity);
    const months = product.accessMonths ?? DEFAULT_ACCESS_MONTHS.AILE;
    return tx.planSubscription.create({ data: { userId, tier: FAMILY_TIER, seats, orderItemId: orderItem.id, startsAt: now, expiresAt: addMonths(now, months) } });
  }
  const sameTier = await tx.planSubscription.findFirst({
    where: { userId, tier: product.planTier, status: "ACTIVE", expiresAt: { gt: now } },
    orderBy: { expiresAt: "desc" },
  });
  const startsAt = sameTier ? sameTier.expiresAt : now;
  const months = (product.accessMonths ?? DEFAULT_ACCESS_MONTHS[product.planTier]) * Math.max(1, orderItem.quantity);
  return tx.planSubscription.create({
    data: { userId, tier: product.planTier, orderItemId: orderItem.id, startsAt, expiresAt: addMonths(startsAt, months) },
  });
}

/** Premium perks still unclaimed on the active plan that this course qualifies for. */
export async function availablePerkForCourse(userId: string, courseId: string): Promise<PlanPerkCode | null> {
  const plan = await getActivePlan(userId);
  if (!planAllows(plan?.tier, "LIVE_LESSON_PERKS") || !plan) return null;
  const course = await db.course.findUnique({ where: { id: courseId }, include: { product: true } });
  if (!course) return null;
  const claimed = await db.planPerkClaim.findMany({ where: { subscriptionId: plan.subscriptionId }, select: { perk: true } });
  const used = new Set(claimed.map((c) => c.perk));
  return perkCandidatesForCourse({ isSpeakingClub: course.isSpeakingClub, category: course.product.category }).find((perk) => !used.has(perk)) ?? null;
}

/** Uses one Premium perk to grant a free, one-billing-month enrollment on a live course. */
export async function claimPerkForCourse(userId: string, courseId: string) {
  const perk = await availablePerkForCourse(userId, courseId);
  const plan = await getActivePlan(userId);
  if (!perk || !plan) throw new Error("Bu ders için kullanılabilir bir Premium plan hakkınız bulunmuyor.");

  await db.$transaction(async (tx) => {
    await tx.planPerkClaim.create({ data: { subscriptionId: plan.subscriptionId, perk, courseId } });
    const existing = await tx.enrollment.findUnique({ where: { userId_courseId: { userId, courseId } } });
    const paidThrough = nextPaidThrough(existing?.paidThrough ?? null);
    await tx.enrollment.upsert({
      where: { userId_courseId: { userId, courseId } },
      update: { status: "ACTIVE", paidThrough, renewalNoticeSentAt: null },
      create: { userId, courseId, status: "ACTIVE", paidThrough },
    });
  });
  await notify(userId, {
    category: "PURCHASE",
    key: `plan-perk:${courseId}`,
    title: "Premium plan hakkın kullanıldı",
    body: "Canlı dersin 1 ay boyunca ücretsiz olarak Canlı Derslerim bölümünde.",
    en: { title: "Your Premium plan perk was used", body: "Your live lesson is free for 1 month in My Live Lessons." },
    href: "/dashboard/live-sessions",
  });
  return perk;
}
