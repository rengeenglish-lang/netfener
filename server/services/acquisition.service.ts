import "server-only";
import { db } from "@/server/db";
import { parseCampaignAttribution } from "@/lib/acquisition";

export const CAMPAIGN_REGISTRATION_EVENT = "registration_completed";

/** Called only after creating the account and recording the required signup agreement. */
export async function recordCampaignRegistration(userId: string, raw: Record<string, unknown>) {
  const metadata = parseCampaignAttribution(raw);
  if (!metadata) return false;
  await db.analyticsEvent.create({ data: { userId, event: CAMPAIGN_REGISTRATION_EVENT, metadata } });
  return true;
}

