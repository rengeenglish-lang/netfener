import "server-only";
import { db } from "@/server/db";
import { getActivePlan, getFamilyPlan } from "@/server/services/plans.service";

/** Where a learner who has not picked a plan yet is sent when they try to add something. */
export const CHOOSE_PLAN_HREF = "/planlar?sec=1";

type Viewer = { id: string; role: string; familyOwnerId?: string | null; planChosenAt?: Date | null };

/**
 * Registered learners first pick a plan (the Ücretsiz plan or a paid one). Until then they can only look
 * at the first of each service and cannot add exams or tests to their dashboard.
 */
export async function hasChosenPlan(user: Viewer) {
  if (user.role !== "STUDENT" || user.familyOwnerId || user.planChosenAt) return true;
  const row = await db.user.findUnique({ where: { id: user.id }, select: { planChosenAt: true, familyOwnerId: true } });
  if (row?.planChosenAt || row?.familyOwnerId) return true;
  const [plan, family] = await Promise.all([getActivePlan(user.id), getFamilyPlan(user.id)]);
  return Boolean(plan || family);
}

/** "Ücretsiz planı seç". */
export async function chooseFreePlan(userId: string) {
  await db.user.updateMany({ where: { id: userId, planChosenAt: null }, data: { planChosenAt: new Date() } });
}
