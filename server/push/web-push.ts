import "server-only";
import webpush from "web-push";
import { db } from "@/server/db";
import { open, seal } from "@/lib/crypto/secret-box";
import { SUPPORT_EMAIL } from "@/lib/social";

/**
 * Web Push (phone and desktop notifications). The VAPID key pair is created once, on first use,
 * and kept in the database (private key encrypted with AUTH_SECRET), so no extra environment
 * variables are needed. Changing AUTH_SECRET makes the site create a new pair; existing
 * subscriptions then stop working and students simply turn notifications on again.
 */
const PUBLIC_KEY = "push_vapid_public";
const PRIVATE_KEY = "push_vapid_private";
const PURPOSE = "web-push";

async function readKeys(secret: string) {
  const rows = await db.appSetting.findMany({ where: { key: { in: [PUBLIC_KEY, PRIVATE_KEY] } } });
  const publicKey = rows.find((r) => r.key === PUBLIC_KEY)?.value;
  const sealed = rows.find((r) => r.key === PRIVATE_KEY)?.value;
  const privateKey = sealed ? open(sealed, secret, PURPOSE) : null;
  return publicKey && privateKey ? { publicKey, privateKey } : null;
}

export async function vapidKeys() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) return null;
  const existing = await readKeys(secret);
  if (existing) return existing;
  const fresh = webpush.generateVAPIDKeys();
  // Two first requests at once: whichever writes first wins, the other re-reads.
  await db.$transaction([
    db.appSetting.deleteMany({ where: { key: { in: [PUBLIC_KEY, PRIVATE_KEY] } } }),
    db.appSetting.create({ data: { key: PUBLIC_KEY, value: fresh.publicKey } }),
    db.appSetting.create({ data: { key: PRIVATE_KEY, value: seal(fresh.privateKey, secret, PURPOSE) } }),
  ]).catch(() => undefined);
  await db.pushSubscription.deleteMany({}); // subscriptions made with an old pair can't be used
  return readKeys(secret);
}

export async function savePushSubscription(userId: string, sub: { endpoint: string; keys: { p256dh: string; auth: string } }, userAgent: string | null) {
  return db.pushSubscription.upsert({
    where: { endpoint: sub.endpoint },
    create: { userId, endpoint: sub.endpoint, p256dh: sub.keys.p256dh, auth: sub.keys.auth, userAgent },
    update: { userId, p256dh: sub.keys.p256dh, auth: sub.keys.auth, userAgent, failureCount: 0, lastFailureAt: null },
  });
}

/**
 * The browser renewed a phone's subscription (service worker "pushsubscriptionchange"). The old
 * endpoint is the proof: only the device that held it knows it. Returns false when it is unknown.
 */
export async function replacePushSubscription(oldEndpoint: string, sub: { endpoint: string; keys: { p256dh: string; auth: string } }) {
  const old = await db.pushSubscription.findUnique({ where: { endpoint: oldEndpoint }, select: { id: true, userId: true, userAgent: true } });
  if (!old) return false;
  await db.$transaction([
    db.pushSubscription.deleteMany({ where: { endpoint: sub.endpoint, NOT: { id: old.id } } }),
    db.pushSubscription.update({ where: { id: old.id }, data: { endpoint: sub.endpoint, p256dh: sub.keys.p256dh, auth: sub.keys.auth, failureCount: 0, lastFailureAt: null } }),
  ]);
  return true;
}

export function removePushSubscription(userId: string, endpoint: string) {
  return db.pushSubscription.deleteMany({ where: { userId, endpoint } });
}

export type PushPayload = { title: string; body?: string | null; url?: string | null; tag?: string };

/** A phone that failed this many sends in a row is skipped; the clean-up cron later removes it. */
export const PUSH_MAX_FAILURES = 5;
/** Skipped phones are kept this long (in case the push service was only down), then deleted. */
export const PUSH_SKIPPED_KEEP_DAYS = 14;

/**
 * What a failed send means for the phone. 404/410: the phone unsubscribed or the app was removed,
 * so it is deleted at once. 403 and 413 are our side (keys, message size) and say nothing about the
 * phone. Anything else (400, 5xx, timeouts) counts towards PUSH_MAX_FAILURES.
 */
export function pushFailureAction(status: number | undefined): "delete" | "count" | "ignore" {
  if (status === 404 || status === 410) return "delete";
  if (status === 403 || status === 413) return "ignore";
  return "count";
}

/** Sends to every device the user turned notifications on for, skipping phones that stopped accepting them. */
export async function pushToUser(userId: string, payload: PushPayload) {
  const subs = await db.pushSubscription.findMany({ where: { userId, failureCount: { lt: PUSH_MAX_FAILURES } } });
  if (!subs.length) return 0;
  const keys = await vapidKeys();
  if (!keys) return 0;
  const body = JSON.stringify({ title: payload.title, body: payload.body ?? "", url: payload.url ?? "/dashboard/notifications", tag: payload.tag });
  let sent = 0;
  for (const s of subs) {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, body, {
        vapidDetails: { subject: `mailto:${SUPPORT_EMAIL}`, publicKey: keys.publicKey, privateKey: keys.privateKey },
        TTL: 60 * 60 * 24,
        timeout: 10_000,
      });
      sent += 1;
      await db.pushSubscription.update({ where: { id: s.id }, data: { failureCount: 0, lastSuccessAt: new Date() } }).catch(() => undefined);
    } catch (error) {
      const status = (error as { statusCode?: number }).statusCode;
      const action = pushFailureAction(status);
      if (action === "delete") await db.pushSubscription.delete({ where: { id: s.id } }).catch(() => undefined);
      else if (action === "count") await db.pushSubscription.update({ where: { id: s.id }, data: { failureCount: { increment: 1 }, lastFailureAt: new Date() } }).catch(() => undefined);
      if (action !== "delete") console.error(`[push] send failed: ${status ?? (error instanceof Error ? error.message : "error")}`);
    }
  }
  return sent;
}

/** Clean-up (hourly cron): removes phones that kept failing and have been skipped for PUSH_SKIPPED_KEEP_DAYS. */
export async function prunePushSubscriptions(now = new Date()) {
  const before = new Date(now.getTime() - PUSH_SKIPPED_KEEP_DAYS * 24 * 60 * 60 * 1000);
  const { count } = await db.pushSubscription.deleteMany({ where: { failureCount: { gte: PUSH_MAX_FAILURES }, lastFailureAt: { lt: before } } });
  return count;
}
