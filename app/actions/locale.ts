"use server";

import { cookies } from "next/headers";
import { AP_LOCALE_COOKIE, LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE, toLocale } from "@/lib/i18n";
import { getAuthContext } from "@/server/auth/context";
import { db } from "@/server/db";

/**
 * Stores the language the visitor picked in the TR/EN switch: for the AP track when picked on an AP
 * page, otherwise for the rest of the site. For a signed-in user it is also saved on the account, so
 * emails and notifications go out in the same language.
 */
export async function setLocaleAction(value: string, area: "site" | "ap" = "site") {
  const locale = toLocale(value);
  (await cookies()).set(area === "ap" ? AP_LOCALE_COOKIE : LOCALE_COOKIE, locale, { path: "/", maxAge: LOCALE_COOKIE_MAX_AGE, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
  const user = await getAuthContext().catch(() => null);
  if (user && user.locale !== locale) await db.user.update({ where: { id: user.id }, data: { locale } }).catch(() => undefined);
}
