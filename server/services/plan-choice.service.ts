import "server-only";
import { db } from "@/server/db";
import { getActivePlan, getFamilyPlan } from "@/server/services/plans.service";

/** Where a learner who has not picked a plan yet is sent when they try to add something. */
export const CHOOSE_PLAN_HREF = "/planlar?sec=1";

type Viewer = { id: string; role: string; familyOwnerId?: string | null; planChosenAt?: Date | null };

/**
 * Whether the learner is on Netfener (the free plan or a paid one). Every account starts on the free
 * plan automatically; only AP-track students (bulk-created by an AP teacher, or signed up from an AP
 * page) start outside it, so they get the AP-only dashboard until they add a Netfener exam or test.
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

/** Adding a Netfener exam or test puts the learner on the free plan; no trip to Planlar first. */
export async function joinFreePlan(user: Viewer) {
  if (user.role === "STUDENT" && !user.planChosenAt && !user.familyOwnerId) await chooseFreePlan(user.id);
}
