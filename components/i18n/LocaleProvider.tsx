"use client";

import { createContext, useContext, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { isApPath } from "@/lib/ap";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n";

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

/**
 * Makes the page language available to client components. AP pages use the AP choice (`apChosen`,
 * nf_lang_ap) and are English without one; other pages use `chosen` (nf_lang) and are Turkish without
 * one. Follows the path, so moving between AP and the rest of the site switches language too.
 */
export function LocaleProvider({ locale, chosen = null, apChosen = null, children }: { locale: Locale; chosen?: Locale | null; apChosen?: Locale | null; children: ReactNode }) {
  const pathname = usePathname() ?? "";
  const value = isApPath(pathname) ? (apChosen ?? "en") : (chosen ?? (locale === "en" ? DEFAULT_LOCALE : locale));
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Locale {
  return useContext(LocaleContext);
}
