import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

export const VIEW_AS_COOKIE = "nf_view_as";
export const VIEW_AS_MAX_AGE = 2 * 60 * 60;

const sign = (value: string) => createHmac("sha256", `${process.env.AUTH_SECRET ?? ""}:view-as`).update(value).digest("base64url");

/** Cookie value: teacher id, the Super Admin's id and an expiry, signed, so it works only for the one who started it. */
export function viewAsToken(teacherId: string, ownerId: string, now = Date.now()) {
  const body = `${teacherId}.${ownerId}.${now + VIEW_AS_MAX_AGE * 1000}`;
  return `${body}.${sign(body)}`;
}

export function readViewAsToken(token: string | undefined, ownerId: string, now = Date.now()) {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 4) return null;
  const [teacherId, forOwner, expires, mac] = parts;
  const body = `${teacherId}.${forOwner}.${expires}`;
  const expected = Buffer.from(sign(body));
  const given = Buffer.from(mac);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  if (forOwner !== ownerId || Number(expires) < now) return null;
  return teacherId;
}
