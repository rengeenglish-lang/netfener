import "server-only";
import { db } from "@/server/db";
import { requireAdministrator } from "@/server/auth/context";
import { summarizeCampaignRegistrations } from "@/lib/acquisition";
import { CAMPAIGN_REGISTRATION_EVENT } from "./acquisition.service";

const MAX_REGISTRATIONS = 5000;
const MAX_ACTIVITY = 50000;
const MAX_ORDERS = 20000;

export async function getCampaignRegistrationReport() {
  await requireAdministrator();
  const days = 30;
  const since = new Date(Date.now() - days * 86_400_000);
  const registrations = await db.analyticsEvent.findMany({
    where: { event: CAMPAIGN_REGISTRATION_EVENT, createdAt: { gte: since }, userId: { not: null } },
    select: { userId: true, metadata: true, createdAt: true },
    orderBy: { createdAt: "desc" },
    take: MAX_REGISTRATIONS + 1,
  });
  const truncatedRegistrations = registrations.length > MAX_REGISTRATIONS;
  if (truncatedRegistrations) registrations.pop();
  const userIds = [...new Set(registrations.flatMap((row) => row.userId ? [row.userId] : []))];
  const [practice, orders] = userIds.length ? await Promise.all([
    db.analyticsEvent.findMany({
      where: { userId: { in: userIds }, event: { in: ["practice_started", "mock_exam_started", "diagnostic_started"] }, createdAt: { gte: since } },
      select: { userId: true, createdAt: true },
      orderBy: { createdAt: "desc" },
      take: MAX_ACTIVITY + 1,
    }),
    db.order.findMany({
      where: { userId: { in: userIds }, status: "PAID", createdAt: { gte: since } },
      select: { userId: true, createdAt: true },
      orderBy: { createdAt: "desc" },
      take: MAX_ORDERS + 1,
    }),
  ]) : [[], []];
  const truncated = truncatedRegistrations || practice.length > MAX_ACTIVITY || orders.length > MAX_ORDERS;
  return { days, truncated, items: summarizeCampaignRegistrations(registrations, practice.slice(0, MAX_ACTIVITY), orders.slice(0, MAX_ORDERS)) };
}
