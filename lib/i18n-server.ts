import { cookies, headers } from "next/headers";
import { isApPath } from "@/lib/ap";
import { AP_LOCALE_COOKIE, LOCALE_COOKIE, toLocale, type Locale } from "@/lib/i18n";

/**
 * The page's language. The AP track and the rest of the site keep separate choices: AP pages are
 * English unless the visitor switched to Turkish on an AP page; other pages are Turkish unless they
 * switched to English there.
 */
export async function getLocale(): Promise<Locale> {
  return (await getChosenLocaleForPage()) ?? (isApPath(await currentPath()) ? "en" : toLocale(undefined));
}

/** The choice made with the switch for this page's area (AP or the rest of the site), or null. */
export async function getChosenLocaleForPage(): Promise<Locale | null> {
  return isApPath(await currentPath()) ? getChosenApLocale() : getChosenLocale();
}

/** The language the visitor picked with the switch on an AP page, or null if they never did. */
export async function getChosenApLocale(): Promise<Locale | null> {
  const value = (await cookies()).get(AP_LOCALE_COOKIE)?.value;
  return value ? toLocale(value) : null;
}

/** The path the proxy saw for this request (empty outside its matched paths or outside a request). */
async function currentPath() {
  try {
    return (await headers()).get("x-nf-path") ?? "";
  } catch {
    return "";
  }
}

/** The language the visitor picked with the switch outside AP, or null if they never did. */
export async function getChosenLocale(): Promise<Locale | null> {
  const value = (await cookies()).get(LOCALE_COOKIE)?.value;
  return value ? toLocale(value) : null;
}

/** A message from a server action or service, in the visitor's language when an English version exists. */
export async function localizeMessage<T extends string | null | undefined>(message: T): Promise<T> {
  if (!message) return message;
  const locale = await getLocale();
  if (locale !== "en") {
    const { toTurkish } = await import("@/lib/messages-tr");
    return toTurkish(message) as T;
  }
  const { MESSAGES_EN } = await import("@/lib/messages-en");
  return (MESSAGES_EN[message] ?? message) as T;
}
