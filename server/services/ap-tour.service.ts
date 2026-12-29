import "server-only";
import { db } from "@/server/db";
import { AP_TOUR_AUTO_VISITS, AP_TOUR_VISIT_GAP_MS, shouldAutoStartTour } from "@/lib/ap-tour";

/** Whether this dashboard load should open the tour by itself (checked again when it is claimed). */
export async function tourAutoStart(userId: string, now = new Date()) {
  const user = await db.user.findUnique({ where: { id: userId }, select: { apTourAutoCount: true, apTourAutoAt: true } });
  return user ? shouldAutoStartTour(user, now) : false;
}

/**
 * Claims one automatic opening: counted only if the user still has one left and the last was a
 * visit ago. One conditional update, so two tabs opening at once count once and only one opens.
 */
export async function claimTourAutoStart(userId: string, now = new Date()) {
  const { count } = await db.user.updateMany({
    where: { id: userId, apTourAutoCount: { lt: AP_TOUR_AUTO_VISITS }, OR: [{ apTourAutoAt: null }, { apTourAutoAt: { lte: new Date(now.getTime() - AP_TOUR_VISIT_GAP_MS) } }] },
    data: { apTourAutoCount: { increment: 1 }, apTourAutoAt: now },
  });
  return count === 1;
}

/** "Don't show it automatically again". */
export async function stopTourAutoStart(userId: string) {
  await db.user.update({ where: { id: userId }, data: { apTourAutoCount: AP_TOUR_AUTO_VISITS } });
}
