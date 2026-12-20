import { cookies, headers } from "next/headers";
import { isApPath } from "@/lib/ap";
import { LOCALE_COOKIE, toLocale, type Locale } from "@/lib/i18n";

/**
 * The page's language: the one the visitor chose with the switch; without a choice, English on the
 * AP track (its pages open in English) and Turkish everywhere else.
 */
export async function getLocale(): Promise<Locale> {
  const chosen = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (chosen) return toLocale(chosen);
  return isApPath(await currentPath()) ? "en" : toLocale(undefined);
}

/** The path the proxy saw for this request (empty outside its matched paths or outside a request). */
async function currentPath() {
  try {
    return (await headers()).get("x-nf-path") ?? "";
  } catch {
    return "";
  }
}

/** The language the visitor explicitly picked with the switch, or null if they never did. */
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
