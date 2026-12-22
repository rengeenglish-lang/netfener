import "server-only";
import { createHash, randomBytes, randomInt } from "node:crypto";
import { after } from "next/server";
import { db } from "@/server/db";
import { WHEEL_PRIZES } from "@/lib/wheel-prizes";
import { normalizeWheelEmail } from "@/lib/wheel-email";
import { renderWheelPrizeEmail } from "@/lib/email/templates";
import { sendOnce } from "@/server/email/transactional";
import { getSiteUrl } from "@/server/env";
import { addMarketingContact, hubspotConfigured } from "@/server/services/hubspot.service";

/** A refusal, worded in both languages (the action picks one). */
export class WheelError extends Error {
  constructor(message: string, readonly en: string) {
    super(message);
  }
}

/** One spin per connection within this many days (guests). */
const IP_WINDOW_DAYS = 30;
/** A plan won or bought on the wheel lets its owner spin again this many days before it ends. */
export const RESPIN_DAYS_BEFORE_END = 5;
const DAY_MS = 86_400_000;
const duplicate = () => new WheelError("Bu e-posta adresi ya da bu bağlantı çarkı daha önce çevirdi.", "This email address or this connection has already spun the wheel.");

function hashIp(ip: string) {
  return createHash("sha256").update(`${process.env.AUTH_SECRET ?? ""}:${ip}`).digest("hex");
}

const dateIn = (d: Date, locale: "tr" | "en") => d.toLocaleDateString(locale === "en" ? "en-GB" : "tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long", year: "numeric" });

/** Codes the wheel hands out start with this; a plan paid or redeemed with one came from the wheel. */
export const isWheelCode = (code: string | null | undefined) => Boolean(code && code.toUpperCase().startsWith("CARK-"));

/**
 * May this registered user spin again? Not while they hold an unused wheel code, and not while a
 * plan that came from the wheel (a won free pass, or a plan bought with a wheel discount) has more
 * than RESPIN_DAYS_BEFORE_END days left. The free plan is no subscription, so it never blocks.
 */
export async function wheelEligibility(userId: string, now = new Date()): Promise<{ ok: true } | { ok: false; reason: "unused-code"; code: string } | { ok: false; reason: "wheel-plan"; from: Date }> {
  const user = await db.user.findUnique({ where: { id: userId }, select: { email: true } });
  if (!user) return { ok: true };
  const entries = await db.wheelEntry.findMany({ where: { OR: [{ userId }, { email: user.email.toLowerCase() }], couponCode: { not: null } }, select: { couponCode: true } });
  if (entries.length) {
    const codes = entries.map((e) => e.couponCode!);
    const unused = await db.coupon.findFirst({
      where: { code: { in: codes }, isActive: true, redemptionCount: 0, OR: [{ expiresAt: null }, { expiresAt: { gt: now } }] },
      select: { code: true },
    });
    if (unused) return { ok: false, reason: "unused-code", code: unused.code };
  }
  const plans = await db.planSubscription.findMany({
    where: { userId, status: "ACTIVE", expiresAt: { gt: now } },
    select: { expiresAt: true, couponPassRedemption: { select: { coupon: { select: { code: true } } } }, orderItem: { select: { order: { select: { couponCode: true } } } } },
  });
  const fromWheel = plans.filter((p) => isWheelCode(p.couponPassRedemption?.coupon.code) || isWheelCode(p.orderItem?.order.couponCode));
  const latest = fromWheel.sort((a, b) => b.expiresAt.getTime() - a.expiresAt.getTime())[0];
  if (latest) {
    const from = new Date(latest.expiresAt.getTime() - RESPIN_DAYS_BEFORE_END * DAY_MS);
    if (from > now) return { ok: false, reason: "wheel-plan", from };
  }
  return { ok: true };
}

/**
 * Draws a prize and records it. Guests spin once per mailbox and connection, and an email that
 * belongs to an account must sign in. Signed-in users spin with their account email, as often as
 * `wheelEligibility` allows (renewing or upgrading).
 */
export async function enterWheel(rawEmail: string, ip: string | null, locale: "tr" | "en" = "tr", user: { id: string; email: string } | null = null): Promise<{ prizeIndex: number }> {
  const email = (user ? user.email : rawEmail).trim().toLowerCase();
  const normalizedEmail = normalizeWheelEmail(email);
  const ipHash = ip ? hashIp(ip) : null;
  const since = new Date(Date.now() - IP_WINDOW_DAYS * DAY_MS);

  if (user) {
    const verdict = await wheelEligibility(user.id);
    if (!verdict.ok && verdict.reason === "unused-code") {
      throw new WheelError(`Kullanmadığın bir çark ödülün var (${verdict.code}). Önce onu kullan ya da süresinin dolmasını bekle.`, `You have an unused wheel prize (${verdict.code}). Use it first, or wait until it expires.`);
    }
    if (!verdict.ok && verdict.reason === "wheel-plan") {
      throw new WheelError(`Planın çarktan geldi. Çarkı, plan bitmeden ${RESPIN_DAYS_BEFORE_END} gün önce, ${dateIn(verdict.from, "tr")} tarihinden itibaren yeniden çevirebilirsin.`, `Your plan came from the wheel. You can spin again from ${dateIn(verdict.from, "en")}, ${RESPIN_DAYS_BEFORE_END} days before it ends.`);
    }
  } else {
    const account = await db.user.findUnique({ where: { email }, select: { id: true } });
    if (account) throw new WheelError("Bu e-posta bir Netfener hesabına ait. Çarkı çevirmek için giriş yap.", "This email belongs to a Netfener account. Sign in to spin the wheel.");
    const existing = await db.wheelEntry.findFirst({
      where: { OR: [{ normalizedEmail }, { email }, ...(ipHash ? [{ ipHash, createdAt: { gte: since } }] : [])] },
      select: { id: true },
    });
    if (existing) throw duplicate();
  }

  const prizeIndex = randomInt(WHEEL_PRIZES.length);
  // One spin at a time per mailbox: a second request waits here, then sees the first one's entry.
  const entryId = await db.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`wheel:${normalizedEmail ?? email}`}))`;
    const recent = await tx.wheelEntry.findFirst({ where: { OR: [{ normalizedEmail }, { email }], createdAt: { gt: new Date(Date.now() - 60_000) } }, select: { id: true } });
    if (recent) throw duplicate();
    const entry = await tx.wheelEntry.create({
      data: { email, normalizedEmail, ipHash, userId: user?.id ?? null, prize: WHEEL_PRIZES[prizeIndex].id, consentAt: new Date(), locale, claimToken: randomBytes(24).toString("base64url") },
      select: { id: true },
    });
    return entry.id;
  });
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

/** How many wheel entrants (distinct emails) HubSpot has, and how many still wait to be sent. */
export async function hubspotBackfillStatus() {
  const [pending, synced] = await Promise.all([
    db.wheelEntry.findMany({ where: { hubspotSyncedAt: null }, distinct: ["email"], select: { email: true } }),
    db.wheelEntry.findMany({ where: { hubspotSyncedAt: { not: null } }, distinct: ["email"], select: { email: true } }),
  ]);
  const done = new Set(synced.map((e) => e.email.toLowerCase()));
  return { configured: hubspotConfigured(), pending: new Set(pending.map((e) => e.email.toLowerCase()).filter((e) => !done.has(e))).size, synced: done.size };
}

/**
 * Sends earlier wheel entrants to HubSpot: everyone who spun before the token was set, or whose
 * sending failed. Every entry has campaign consent (the wheel requires it). One request per email,
 * at most `limit` emails per run, so a run stays well inside a request's time; run it again for the
 * rest. Entries already sent are never sent again.
 */
export async function backfillHubspot(limit = 150, fetcher: typeof fetch = fetch) {
  if (!hubspotConfigured()) return { configured: false as const, sent: 0, failed: 0, remaining: (await hubspotBackfillStatus()).pending };
  const entries = await db.wheelEntry.findMany({ where: { hubspotSyncedAt: null }, orderBy: { createdAt: "asc" }, select: { email: true } });
  const emails = [...new Set(entries.map((e) => e.email.toLowerCase()))];
  let sent = 0;
  let failed = 0;
  for (const email of emails.slice(0, limit)) {
    const ok = await addMarketingContact(email, fetcher).catch(() => false);
    if (ok) {
      sent += 1;
      await db.wheelEntry.updateMany({ where: { email: { equals: email, mode: "insensitive" }, hubspotSyncedAt: null }, data: { hubspotSyncedAt: new Date() } });
    } else failed += 1;
  }
  return { configured: true as const, sent, failed, remaining: Math.max(0, emails.length - sent) };
}
