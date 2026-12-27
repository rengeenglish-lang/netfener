import { runEncouragementCron } from "@/server/services/encouragement.service";

export const maxDuration = 60;

/**
 * Daily Vercel Cron (see vercel.json, 16:10 UTC = 19:10 Istanbul): sends each student who finished
 * tasks or practised in the last two days an encouraging note, at most once every two days. Same
 * `Authorization: Bearer $CRON_SECRET` guard as the other crons.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  return Response.json(await runEncouragementCron());
}
