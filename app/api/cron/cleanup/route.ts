import { purgeOldSuggestionImages } from "@/server/services/suggestions.service";
import { prunePushSubscriptions } from "@/server/push/web-push";

export const maxDuration = 60;

/**
 * Hourly Vercel Cron (see vercel.json): deletes suggestion screenshots before they are 72 hours old,
 * and phones that stopped accepting notifications (skipped for two weeks).
 * Same `Authorization: Bearer $CRON_SECRET` guard as the other crons.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  return Response.json({ suggestionImagesDeleted: await purgeOldSuggestionImages(), pushSubscriptionsDeleted: await prunePushSubscriptions() });
}
