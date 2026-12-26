import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { z } from "zod";
import { db } from "@/server/db";
import { verifyPassword } from "@/server/auth/password";
import { validateCanonicalUrl } from "@/server/env";
import { applyIdleLimit, authConfig } from "@/auth.config";
import { isGoogleConfigured, resolveGoogleUser } from "@/server/auth/google";
import { consumeBookSigninToken, sendGoogleWelcome } from "@/server/services/account-email.service";
import { consumeProfileSwitch } from "@/server/services/family.service";
import { recordTermsAcceptance } from "@/server/services/consent.service";
import { applyReferral, REFERRAL_COOKIE } from "@/server/services/referrals.service";
import { cookies } from "next/headers";
import { checkDeviceToken, startAuthSession } from "@/server/services/auth-sessions.service";
import { expandLogin } from "@/lib/school-roster";
import { accountForLoginCode } from "@/server/services/code-accounts.service";

declare module "next-auth" {
  interface Session {
    /** The signed-in device's id (auth_sessions row), used to mark "this device" and to sign out. */
    sid?: string;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    sid?: string;
    checkedAt?: number;
    /** Set when the device was signed out elsewhere; the session then carries no user. */
    revoked?: boolean;
    /** Signed in with a first-time password that must be changed (school list import). */
    mustChange?: boolean;
    /** A code account: never signed out for being idle (see KEEP_SIGNED_IN_SECONDS). */
    keep?: boolean;
  }
}

validateCanonicalUrl();

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  callbacks: {
    ...authConfig.callbacks,
    async jwt({ token, user }) {
      if (user?.id) {
        token.sub = user.id; // Netfener user id (set by the Google signIn callback below)
        token.sid = await startAuthSession(user.id).catch(() => undefined); // this sign-in is one device
        token.checkedAt = Date.now();
        const fresh = await db.user.findUnique({ where: { id: user.id }, select: { mustChangePassword: true, adminManaged: true } }).catch(() => null);
        token.mustChange = fresh?.mustChangePassword ? true : undefined;
        token.keep = fresh?.adminManaged ? true : undefined;
        return token;
      }
      const active = applyIdleLimit(token);
      return active ? checkDeviceToken(active) : null;
    },
    session({ session, token }) {
      if (token.revoked) return { expires: session.expires } as typeof session; // device signed out elsewhere
      if (session.user && token.sub) session.user.id = token.sub;
      session.sid = token.sid;
      return session;
    },
    async signIn({ account, profile, user }) {
      if (account?.provider !== "google") return true;
      const resolved = await resolveGoogleUser({
        email: profile?.email,
        emailVerified: profile?.email_verified,
        name: profile?.name,
        image: typeof profile?.picture === "string" ? profile.picture : null,
      });
      if (!resolved.ok) return false;
      user.id = resolved.userId; // the session id must be the Netfener user id, never Google's subject
      if (resolved.created) {
        await recordTermsAcceptance(resolved.userId, "GOOGLE").catch(() => undefined);
        // A Google sign-up that started from an invite link (the code waits in a cookie).
        const ref = (await cookies()).get(REFERRAL_COOKIE)?.value;
        if (ref) await applyReferral(resolved.userId, ref).catch(() => null);
        await sendGoogleWelcome(resolved.userId).catch(() => undefined);
      }
      return true;
    },
  },
  providers: [
    Credentials({
      id: "book-email",
      credentials: { token: { type: "text" } },
      async authorize(credentials) { return consumeBookSigninToken(credentials.token); },
    }),
    Credentials({
      // Accounts the Super Admin made sign in with a code only (BookR Class style).
      id: "login-code",
      credentials: { code: { type: "text" } },
      async authorize(credentials) { return accountForLoginCode(credentials.code); },
    }),
    Credentials({
      // Aile planı: hop between the owner's and the members' profiles. The token is issued by a server
      // action only after it checked that both profiles are one family, and it works once, for a minute.
      id: "family-switch",
      credentials: { token: { type: "text" } },
      async authorize(credentials) { return consumeProfileSwitch(credentials.token); },
    }),
    ...(isGoogleConfigured() ? [Google({ clientId: process.env.AUTH_GOOGLE_ID, clientSecret: process.env.AUTH_GOOGLE_SECRET })] : []),
    Credentials({
      credentials: { email: { type: "email" }, password: { type: "password" } },
      async authorize(credentials) {
        // A school-list student may type just their login ID ("ali.catalsakal"); expandLogin adds the domain.
        const parsed = z.object({ email: z.string().trim().min(1).max(254), password: z.string().min(1).max(128) }).safeParse(credentials);
        if (!parsed.success) return null;
        const user = await db.user.findUnique({
          where: { email: expandLogin(parsed.data.email) },
          select: { id: true, email: true, name: true, password: true, isActive: true },
        });
        if (!user?.password || !user.isActive || !(await verifyPassword(parsed.data.password, user.password))) return null;
        return { id: user.id, email: user.email, name: user.name };
      },
    }),
  ],
  logger: {
    error(error) {
      if (error.name === "CredentialsSignin" || ("type" in error && error.type === "CredentialsSignin")) return;
      if (process.env.NODE_ENV === "development") console.error(error);
      else console.error(`[auth] ${error.name || "Authentication error"}`);
    },
  },
});

declare module "next-auth" {
  interface Session {
    user: { id: string; name?: string | null; email?: string | null; image?: string | null };
  }
}
