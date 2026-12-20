import "server-only";
import { createHash, randomBytes, randomInt } from "node:crypto";
import { after } from "next/server";
import { db } from "@/server/db";
import { WHEEL_PRIZES } from "@/lib/wheel-prizes";
import { normalizeWheelEmail } from "@/lib/wheel-email";
import { renderWheelPrizeEmail } from "@/lib/email/templates";
import { sendOnce } from "@/server/email/transactional";
import { getSiteUrl } from "@/server/env";
import { addMarketingContact } from "@/server/services/hubspot.service";

export class WheelError extends Error {}

/** One spin per connection within this many days. */
const IP_WINDOW_DAYS = 30;
const DUPLICATE_MESSAGE = "Bu e-posta adresi ya da bu bağlantı çarkı daha önce çevirdi.";

function hashIp(ip: string) {
  return createHash("sha256").update(`${process.env.AUTH_SECRET ?? ""}:${ip}`).digest("hex");
}

/** Draws a prize and records it, unless this mailbox or connection has already spun. */
export async function enterWheel(rawEmail: string, ip: string | null, locale: "tr" | "en" = "tr"): Promise<{ prizeIndex: number }> {
  const email = rawEmail.trim().toLowerCase();
  const normalizedEmail = normalizeWheelEmail(email);
  const ipHash = ip ? hashIp(ip) : null;
  const since = new Date(Date.now() - IP_WINDOW_DAYS * 24 * 60 * 60 * 1000);

  const existing = await db.wheelEntry.findFirst({
    where: {
      OR: [{ normalizedEmail }, { email }, ...(ipHash ? [{ ipHash, createdAt: { gte: since } }] : [])],
    },
    select: { id: true },
  });
  if (existing) throw new WheelError(DUPLICATE_MESSAGE);

  const prizeIndex = randomInt(WHEEL_PRIZES.length);
  let entryId: string;
  try {
    const entry = await db.wheelEntry.create({
      data: { email, normalizedEmail, ipHash, prize: WHEEL_PRIZES[prizeIndex].id, consentAt: new Date(), locale, claimToken: randomBytes(24).toString("base64url") },
      select: { id: true },
    });
    entryId = entry.id;
  } catch (error) {
    // Two spins at once: the unique constraint rejects the second one.
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      throw new WheelError(DUPLICATE_MESSAGE);
    }
    throw error;
  }
  // The prize becomes a personal code; the email with the link that applies it, and the HubSpot
  // contact, go out after the response so the wheel never waits on them.
  const follow = () => confirmWheelPrize(entryId).catch((e) => console.error("[wheel] prize follow-up failed", e));
  try {
    after(follow);
  } catch {
    void follow();
  }
  return { prizeIndex };
}

/** How each prize is honoured: a one-use discount code, or a free pass of plan access. */
export const PRIZE_RULES: Record<string, { kind: "PERCENT"; value: number } | { kind: "FREE_PASS"; days: number; tier: "UZMAN" }> = {
  "discount-15": { kind: "PERCENT", value: 15 },
  "discount-30": { kind: "PERCENT", value: 30 },
  "free-1-month": { kind: "FREE_PASS", days: 30, tier: "UZMAN" },
  "free-2-months": { kind: "FREE_PASS", days: 60, tier: "UZMAN" },
  "full-access": { kind: "FREE_PASS", days: 30, tier: "UZMAN" },
};
/** Days a prize code stays usable. */
export const PRIZE_VALID_DAYS = 30;

const code = () => `CARK-${randomBytes(4).toString("hex").toUpperCase()}`;

/**
 * Confirms a spin's prize: creates its personal code (once), emails the winner a link that applies
 * it, and adds them to HubSpot marketing contacts. Safe to run again: each step happens once.
 */
export async function confirmWheelPrize(entryId: string) {
  const entry = await db.wheelEntry.findUnique({ where: { id: entryId } });
  if (!entry) return;
  const rule = PRIZE_RULES[entry.prize];
  if (!rule) return;
  const expiresAt = new Date(entry.createdAt.getTime() + PRIZE_VALID_DAYS * 86_400_000);
  let couponCode = entry.couponCode;
  if (!couponCode) {
    couponCode = code();
    const prize = WHEEL_PRIZES.find((p) => p.id === entry.prize)!;
    await db.coupon.create({
      data: rule.kind === "PERCENT"
        ? { code: couponCode, type: "PERCENT", value: rule.value, description: `Çark ödülü: ${prize.title}`, maxRedemptions: 1, expiresAt }
        : { code: couponCode, type: "FREE_PASS", value: 0, description: `Çark ödülü: ${prize.title}`, maxRedemptions: 1, expiresAt, passDays: rule.days, passTier: rule.tier },
    });
    await db.wheelEntry.update({ where: { id: entry.id }, data: { couponCode } });
  }
  const site = getSiteUrl().replace(/\/$/, "");
  const prize = WHEEL_PRIZES.find((p) => p.id === entry.prize)!;
  const en = entry.locale === "en";
  await sendOnce(`wheel-prize:${entry.id}`, "WHEEL_PRIZE", entry.email, renderWheelPrizeEmail({
    prizeTitle: en ? prize.titleEn : prize.title,
    code: couponCode,
    claimUrl: `${site}/cark/odul?t=${entry.claimToken}`,
    expiresAt,
    freePass: rule.kind === "FREE_PASS",
    siteUrl: site,
  }, en ? "en" : "tr")).catch((e) => console.error("[wheel] prize email failed", e));
  if (!entry.hubspotSyncedAt && (await addMarketingContact(entry.email).catch(() => false))) {
    await db.wheelEntry.update({ where: { id: entry.id }, data: { hubspotSyncedAt: new Date() } });
  }
}

/** The claim link's entry, with its code and whether that code is still usable. */
export async function wheelClaim(token: string) {
  if (!/^[\w-]{20,64}$/.test(token)) return null;
  const entry = await db.wheelEntry.findUnique({ where: { claimToken: token }, select: { id: true, prize: true, couponCode: true, createdAt: true } });
  if (!entry?.couponCode) return null;
  const coupon = await db.coupon.findUnique({ where: { code: entry.couponCode }, select: { type: true, expiresAt: true, redemptionCount: true, maxRedemptions: true, isActive: true } });
  if (!coupon) return null;
  const usable = coupon.isActive && (!coupon.expiresAt || coupon.expiresAt > new Date()) && (!coupon.maxRedemptions || coupon.redemptionCount < coupon.maxRedemptions);
  return { ...entry, code: entry.couponCode, freePass: coupon.type === "FREE_PASS", expiresAt: coupon.expiresAt, usable };
}

export async function markWheelClaimed(entryId: string) {
  await db.wheelEntry.updateMany({ where: { id: entryId, claimedAt: null }, data: { claimedAt: new Date() } });
}
