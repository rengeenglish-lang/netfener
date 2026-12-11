"use server";

import { cookies } from "next/headers";
import { LOCALE_COOKIE, LOCALE_COOKIE_MAX_AGE, toLocale } from "@/lib/i18n";

/** Stores the site language the visitor picked in the TR/EN switch. */
export async function setLocaleAction(value: string) {
  (await cookies()).set(LOCALE_COOKIE, toLocale(value), { path: "/", maxAge: LOCALE_COOKIE_MAX_AGE, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
}
