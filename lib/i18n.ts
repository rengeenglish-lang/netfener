/**
 * Site language. Turkish is the default; visitors can switch the site to English with the TR/EN
 * switch in the header (LanguageSwitch), which stores the choice in the nf_lang cookie.
 *
 * Text is written next to the code that shows it: `t(locale, "Türkçe", "English")`. Server
 * components get the locale from getLocale() (lib/i18n-server.ts), client components from
 * useLocale() (components/i18n/LocaleProvider.tsx). Pages not translated yet stay in Turkish.
 * AP pages are English only and do not use this.
 */
export const LOCALES = ["tr", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "tr";
export const LOCALE_COOKIE = "nf_lang";
/** One year, in seconds. */
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export function toLocale(value: unknown): Locale {
  return value === "en" ? "en" : DEFAULT_LOCALE;
}

/** The text for the locale. */
export function t<T>(locale: Locale, tr: T, en: T): T {
  return locale === "en" ? en : tr;
}

/** BCP 47 tag for number and date formatting. */
export function intlLocale(locale: Locale) {
  return locale === "en" ? "en-GB" : "tr-TR";
}
