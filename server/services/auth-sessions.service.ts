import "server-only";
import { headers } from "next/headers";
import { db } from "@/server/db";
import { DEVICE_ACTIVE_MS, deviceLabel } from "@/lib/auth/device";

/** The session token is checked against the database at most this often. */
const CHECK_EVERY_MS = 60 * 1000;
/** lastSeenAt is written at most this often, so an open tab does not write on every page view. */
const TOUCH_EVERY_MS = 10 * 60 * 1000;

export type DeviceToken = { sub?: string; sid?: string; iat?: number; checkedAt?: number; revoked?: boolean };

/** Records a new sign-in as a device and returns its id for the session token. */
export async function startAuthSession(userId: string): Promise<string | undefined> {
  const userAgent = (await headers()).get("user-agent");
  const row = await db.authSession.create({ data: { userId, deviceName: deviceLabel(userAgent) }, select: { id: true } });
  return row.id;
}

/**
 * Runs on every session read, at most once a minute per session. The session is revoked when its
 * device was signed out, or when the user chose "sign out everywhere" after it was issued. Sessions
 * that started before devices were tracked have no device row; only the user-wide sign-out reaches them.
 */
export async function checkDeviceToken(token: DeviceToken): Promise<DeviceToken> {
  if (token.revoked || !token.sub) return token;
  const now = Date.now();
  if (now - (token.checkedAt ?? 0) < CHECK_EVERY_MS) return token;

  const user = await db.user.findUnique({
    where: { id: token.sub },
    select: {
      sessionsRevokedAt: true,
      authSessions: { where: token.sid ? { id: token.sid } : { id: "" }, select: { revokedAt: true, lastSeenAt: true } },
    },
  });
  if (!user) return { ...token, revoked: true };
  const issuedAt = (token.iat ?? 0) * 1000;
  if (user.sessionsRevokedAt && issuedAt < user.sessionsRevokedAt.getTime()) return { ...token, revoked: true };

  if (token.sid) {
    const row = user.authSessions[0];
    if (!row || row.revokedAt) return { ...token, revoked: true };
    if (now - row.lastSeenAt.getTime() > TOUCH_EVERY_MS) {
      await db.authSession.update({ where: { id: token.sid }, data: { lastSeenAt: new Date(now) } });
    }
  }
  return { ...token, checkedAt: now };
}

/** Devices that are still signed in, most recently used first. */
export async function listAuthSessions(userId: string, currentSid?: string) {
  const rows = await db.authSession.findMany({
    where: { userId, revokedAt: null, lastSeenAt: { gt: new Date(Date.now() - DEVICE_ACTIVE_MS) } },
    orderBy: { lastSeenAt: "desc" },
    select: { id: true, deviceName: true, createdAt: true, lastSeenAt: true },
  });
  return rows.map((row) => ({ ...row, current: row.id === currentSid }));
}

/** Signs one device out. Only the user's own devices can be revoked. */
export async function revokeAuthSession(userId: string, id: string) {
  await db.authSession.updateMany({ where: { id, userId, revokedAt: null }, data: { revokedAt: new Date() } });
}

/** Signs every device out, the one in use included, including sessions that predate device tracking. */
export async function revokeAllAuthSessions(userId: string) {
  const now = new Date();
  await db.user.update({ where: { id: userId }, data: { sessionsRevokedAt: now } });
  await db.authSession.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: now } });
}
