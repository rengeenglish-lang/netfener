import "server-only";
import { isAdmin } from "@/lib/roles";
import { db } from "@/server/db";
import { FREE_LIFETIME, LIMIT_LABELS, limitFor, type LimitKey } from "@/lib/plans";
import { getActivePlan, getFamilyPlan } from "@/server/services/plans.service";

type Viewer = { id: string; role: string };

/** The calendar month (UTC) a moment falls in, as [start, end). Allowances reset on the 1st. */
export function monthRange(at: Date) {
  const start = new Date(Date.UTC(at.getUTCFullYear(), at.getUTCMonth(), 1));
  const end = new Date(Date.UTC(at.getUTCFullYear(), at.getUTCMonth() + 1, 1));
  return { start, end };
}

const isStaff = (u: Viewer) => isAdmin(u.role) || u.role === "TEACHER" || u.role === "SUPER_ADMIN";

/** This month's allowance for one of the plan limits (Infinity = unlimited). Staff are unlimited. */
export async function planLimit(user: Viewer, key: LimitKey) {
  if (isStaff(user)) return Infinity;
  const [plan, family] = await Promise.all([getActivePlan(user.id), getFamilyPlan(user.id)]);
  return limitFor(plan?.tier, Boolean(family), key);
}

const ALL_TIME = { start: new Date(0), end: new Date(Date.UTC(9999, 0, 1)) };

/**
 * The allowance that applies and the period it is counted over: the plan's monthly allowance, or, when
 * the plan has none for this, the Ücretsiz plan's one-time allowance counted over all time.
 */
export async function allowanceScope(user: Viewer, key: LimitKey, at = new Date()) {
  const monthly = await planLimit(user, key);
  const lifetime = FREE_LIFETIME[key] ?? 0;
  if (monthly <= 0 && lifetime > 0) return { limit: lifetime, lifetime: true, ...ALL_TIME };
  return { limit: monthly, lifetime: false, ...monthRange(at) };
}

/** How much of an allowance this profile has used between `start` and `end` (default: the month of `at`). */
export async function usedThisMonth(userId: string, key: LimitKey, at = new Date(), range = monthRange(at)) {
  const { start, end } = range;
  switch (key) {
    case "liveLessons":
      return db.groupLessonEnrollment.count({ where: { studentId: userId, viaPlan: true, status: "ACTIVE", slot: { startsAt: { gte: start, lt: end } } } });
    case "speakingClub":
      return db.speakingClubVisit.count({ where: { userId, day: { gte: start, lt: end } } });
    case "writingChecks":
      return db.writingFeedback.count({ where: { userId, createdAt: { gte: start, lt: end }, status: { not: "FAILED" } } });
    case "speakingChecks":
      return db.ieltsSpeakingSubmission.count({ where: { userId, submittedAt: { gte: start, lt: end } } });
    case "ebooks":
      return db.ebookPlanClaim.count({ where: { userId, claimedAt: { gte: start, lt: end } } });
  }
}

export type Quota = { limit: number; used: number; remaining: number; unlimited: boolean; included: boolean; /** Ücretsiz plan's one-time allowance. */ lifetime: boolean };

export async function quota(user: Viewer, key: LimitKey, at = new Date()): Promise<Quota> {
  const scope = await allowanceScope(user, key, at);
  const used = await usedThisMonth(user.id, key, at, scope);
  const { limit } = scope;
  return { limit, used, remaining: Math.max(0, limit - used), unlimited: !Number.isFinite(limit), included: limit > 0, lifetime: scope.lifetime };
}

/** A user-facing reason the allowance blocks this use, or null when it is fine. */
export function quotaProblem(q: Quota, key: LimitKey) {
  if (!q.included) return `Planında ${LIMIT_LABELS[key]} yok. Pro veya Premium planıyla açılır.`;
  if (q.remaining <= 0 && q.lifetime) return `Ücretsiz plandaki ${q.limit} ${LIMIT_LABELS[key]} hakkını kullandın. Pro veya Premium planıyla her ay yenilenir.`;
  if (q.remaining <= 0) return `Bu ayki ${LIMIT_LABELS[key]} hakkını kullandın (${q.used}/${q.limit}). Yeni ay başında yenilenir; Premium planında daha fazlası var.`;
  return null;
}
