import "server-only";
import { createHmac, randomInt } from "node:crypto";
import { getAuthSecret } from "@/server/env";
import { open, seal } from "@/lib/crypto/secret-box";

const VIEW_PURPOSE = "login-code-view";
const secret = () => { const s = getAuthSecret(); if (!s) throw new Error("AUTH_SECRET is not set"); return s; };

/** The code, encrypted, so the Super Admin can read it again later on the Code accounts page. */
export const sealLoginCode = (code: string) => seal(code, secret(), VIEW_PURPOSE);
export const openLoginCode = (sealed: string | null | undefined) => (sealed ? open(sealed, secret(), VIEW_PURPOSE) : null);

/** No 0/O, 1/I/L, 5/S, 8/B: easy to read aloud and to copy from a card. */
const ALPHABET = "2346789ACDEFGHJKMNPQRTUVWXYZ";

/** A new sign-in code, e.g. "K7MQ-4XPA" (28^8 ≈ 3.8 × 10^11 combinations). */
export function newLoginCode() {
  const pick = () => Array.from({ length: 4 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
  return `${pick()}-${pick()}`;
}

/** What the user typed, without spaces, dashes or case: "k7mq 4xpa" → "K7MQ4XPA". */
export const normalizeLoginCode = (raw: unknown) => String(raw ?? "").toUpperCase().replace(/[^0-9A-Z]/g, "");

/** The stored form: a keyed hash, so the database never holds a usable code. */
export function hashLoginCode(raw: unknown) {
  const code = normalizeLoginCode(raw);
  if (code.length !== 8) return null;
  const secret = getAuthSecret();
  if (!secret) throw new Error("AUTH_SECRET is not set");
  return createHmac("sha256", secret).update(`login-code:${code}`).digest("hex");
}
