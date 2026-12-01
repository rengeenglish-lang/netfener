import "server-only";
import { FREE_YDS_DENEME_COUNT } from "@/lib/online-denemeler/tracks";
import { cache } from "react";
import { db, type TransactionClient } from "@/server/db";
import {
  BASLANGIC_MOCK_EXAM_LIMIT,
  DEFAULT_ACCESS_MONTHS,
  PLAN_RANK,
  addMonths,
  perkCandidatesForCourse,
  planAllows,
  type PlanFeature,
  type PlanPerkCode,
  type PlanTierCode,
} from "@/lib/plans";
import { nextPaidThrough } from "@/lib/billing";
import { notify } from "@/server/services/notifications.service";
import { planIncludesLiveLessons } from "@/lib/plan-purchase-access";

export type ActivePlan = { subscriptionId: string; tier: PlanTierCode; startsAt: Date; expiresAt: Date; livePerksIncluded: boolean };

/** The student's best currently-running plan (highest tier; latest expiry breaks ties). */
export const getActivePlan = cache(async (userId: string): Promise<ActivePlan | null> => {
  const now = new Date();
  const subs = await db.planSubscription.findMany({
    where: { userId, status: "ACTIVE", startsAt: { lte: now }, expiresAt: { gt: now } },
    include: { orderItem: { select: { order: { select: { checkoutConsent: true } } } } },
  });
  const best = subs.sort((a, b) => PLAN_RANK[b.tier] - PLAN_RANK[a.tier] || b.expiresAt.getTime() - a.expiresAt.getTime())[0];
  return best ? { subscriptionId: best.id, tier: best.tier, startsAt: best.startsAt, expiresAt: best.expiresAt, livePerksIncluded: subs.some((sub) => planIncludesLiveLessons(sub.tier, sub.orderItem?.order.checkoutConsent)) } : null;
});

export type PlanAccess = {
  plan: ActivePlan | null;
  /** Teachers/admins see everything so they can review content without buying a plan. */
  isStaff: boolean;
  can: (feature: PlanFeature) => boolean;
};

export async function getPlanAccess(user: { id: string; role: string } | null): Promise<PlanAccess> {
  if (!user) return { plan: null, isStaff: false, can: () => false };
  const isStaff = user.role === "ADMIN" || user.role === "TEACHER";
  const plan = await getActivePlan(user.id);
  return { plan, isStaff, can: (feature) => isStaff || (feature === "LIVE_LESSON_PERKS" ? Boolean(plan?.livePerksIncluded) : planAllows(plan?.tier, feature)) };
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
    db.onlineDenemeAttempt.count({ where: { userId, startedAt: since, denemeNo: { gt: FREE_YDS_DENEME_COUNT } } }),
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
  product: { planTier: PlanTierCode | null; accessMonths: number | null },
) {
  if (!product.planTier) return null;
  const existing = await tx.planSubscription.findUnique({ where: { orderItemId: orderItem.id } });
  if (existing) return existing;

  const now = new Date();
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

/** An overlapping older plan keeps its purchased live rights, even beside a newer digital plan. */
async function findLivePerk(client: Pick<TransactionClient, "course" | "planSubscription">, userId: string, courseId: string, now: Date) {
  const [course, subscriptions] = await Promise.all([
    client.course.findUnique({ where: { id: courseId }, include: { product: true } }),
    client.planSubscription.findMany({
      where: { userId, tier: "UZMAN", status: "ACTIVE", startsAt: { lte: now }, expiresAt: { gt: now } },
      orderBy: { expiresAt: "asc" },
      include: { orderItem: { select: { order: { select: { checkoutConsent: true } } } }, perkClaims: { select: { perk: true } } },
    }),
  ]);
  if (!course) return null;
  const candidates = perkCandidatesForCourse({ isSpeakingClub: course.isSpeakingClub, category: course.product.category });
  for (const subscription of subscriptions) {
    if (!planIncludesLiveLessons(subscription.tier, subscription.orderItem?.order.checkoutConsent)) continue;
    const used = new Set(subscription.perkClaims.map((claim) => claim.perk));
    const perk = candidates.find((candidate) => !used.has(candidate));
    if (perk) return { subscriptionId: subscription.id, perk };
  }
  return null;
}

/** Uzman perks still unclaimed under the terms of an eligible active purchase. */
export async function availablePerkForCourse(userId: string, courseId: string): Promise<PlanPerkCode | null> {
  return (await findLivePerk(db, userId, courseId, new Date()))?.perk ?? null;
}

/** Uses one Uzman perk to grant a free, one-billing-month enrollment on a live course. */
export async function claimPerkForCourse(userId: string, courseId: string) {
  const perk = await db.$transaction(async (tx) => {
    // Re-read eligibility under a per-student lock: a direct action call cannot bypass the
    // purchased offer, expiry or already-claimed perk checks shown by the page.
    await tx.$queryRaw`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`;
    const available = await findLivePerk(tx, userId, courseId, new Date());
    if (!available) throw new Error("Bu ders için kullanılabilir bir Uzman plan hakkınız bulunmuyor. İndirimli Aralık Uzman planına canlı dersler dahil değildir.");
    await tx.planPerkClaim.create({ data: { subscriptionId: available.subscriptionId, perk: available.perk, courseId } });
    const existing = await tx.enrollment.findUnique({ where: { userId_courseId: { userId, courseId } } });
    const paidThrough = nextPaidThrough(existing?.paidThrough ?? null);
    await tx.enrollment.upsert({
      where: { userId_courseId: { userId, courseId } },
      update: { status: "ACTIVE", paidThrough, renewalNoticeSentAt: null },
      create: { userId, courseId, status: "ACTIVE", paidThrough },
    });
    return available.perk;
  });
  await notify(userId, {
    category: "PURCHASE",
    key: `plan-perk:${courseId}`,
    title: "Uzman plan hakkın kullanıldı",
    body: "Canlı dersin 1 ay boyunca ücretsiz olarak Canlı Derslerim bölümünde.",
    href: "/dashboard/live-sessions",
  });
  return perk;
}
