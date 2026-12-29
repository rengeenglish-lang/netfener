import type { NextAuthConfig } from "next-auth";
import { getAuthSecret } from "@/server/env";

/**
 * Minimal subset of the NextAuth config — no Credentials provider (which needs Prisma/scrypt).
 * Shared by the full `auth.ts` (API routes/Server Components) and `proxy.ts` (the lean per-request
 * session check), so both read the same session cookie the same way.
 */
/** Everyone else is signed out after this long without using the site (the session refreshes while in use). */
export const IDLE_SIGN_OUT_SECONDS = 8 * 60 * 60;
/**
 * Code accounts (made by the Super Admin, sign in with a code) stay signed in until they sign out
 * themselves, or the admin gives a new code / turns the account off. 400 days is the longest a
 * browser keeps a cookie; it renews every time the student opens the site.
 */
export const KEEP_SIGNED_IN_SECONDS = 400 * 24 * 60 * 60;

/** Applies the 8-hour idle sign-out to every session except the ones marked `keep` (code accounts). */
export function applyIdleLimit<T extends { iat?: number; keep?: boolean }>(token: T, now = Date.now()): T | null {
  if (token.keep) return token;
  // `iat` is re-stamped each time the session cookie is refreshed, so it is the last time the site was used.
  if (typeof token.iat === "number" && now - token.iat * 1000 > IDLE_SIGN_OUT_SECONDS * 1000) return null;
  return token;
}

export const authConfig = {
  secret: getAuthSecret(),
  session: { strategy: "jwt", maxAge: KEEP_SIGNED_IN_SECONDS, updateAge: 60 * 60 },
  pages: { signIn: "/sign-in" },
  callbacks: {
    jwt({ token }) {
      return applyIdleLimit(token);
    },
    session({ session, token }) {
      if (session.user && token.sub) session.user.id = token.sub;
      // Imported students with a first-time password: the proxy sends them to /hesap/ilk-sifre.
      if (token.mustChange) (session as typeof session & { mustChange?: boolean }).mustChange = true;
      return session;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
