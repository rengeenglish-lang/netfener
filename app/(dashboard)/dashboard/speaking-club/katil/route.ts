import { NextResponse, type NextRequest } from "next/server";
import { getAuthContext } from "@/server/auth/context";
import { db } from "@/server/db";
import { getSpeakingClubRooms, speakingLevel } from "@/server/services/speaking-club.service";
import { hasSpeakingClubConsent } from "@/server/services/consent.service";
import { quota } from "@/server/services/plan-quotas.service";

/**
 * "Odaya katıl": counts the day against the plan's Speaking Club allowance (Pro 2, Premium and Aile 4
 * a month; reopening the room the same day is free) and then opens the learner's level room.
 */
export async function GET(request: NextRequest) {
  const back = (reason: string) => NextResponse.redirect(new URL(`/dashboard/speaking-club?durum=${reason}`, request.url));
  const user = await getAuthContext();
  if (!user) return NextResponse.redirect(new URL("/sign-in?next=/dashboard/speaking-club", request.url));
  if (!(await hasSpeakingClubConsent(user.id))) return back("onay");
  const [level, { rooms }] = await Promise.all([speakingLevel(user.id), getSpeakingClubRooms()]);
  const room = level ? rooms.find((r) => r.key === level.group) : null;
  if (!room?.url) return back("oda");

  const now = new Date();
  const day = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const already = await db.speakingClubVisit.findUnique({ where: { userId_day: { userId: user.id, day } } });
  if (!already) {
    const q = await quota(user, "speakingClub", now);
    if (!q.included) return back("plan");
    if (q.remaining <= 0) return back("hak");
    await db.speakingClubVisit.create({ data: { userId: user.id, day } }).catch(() => undefined);
  }
  return NextResponse.redirect(room.url);
}
