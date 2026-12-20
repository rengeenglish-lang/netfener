"use client";

import { createContext, useContext, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { isApPath } from "@/lib/ap";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n";

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

/**
 * Makes the site language available to client components: the visitor's choice with the switch
 * (`chosen`, from the nf_lang cookie), or without one English on AP pages and `locale` elsewhere.
 * Follows the path, so moving between AP and the rest of the site switches language too.
 */
export function LocaleProvider({ locale, chosen = null, children }: { locale: Locale; chosen?: Locale | null; children: ReactNode }) {
  const pathname = usePathname() ?? "";
  const value = chosen ?? (isApPath(pathname) ? "en" : locale === "en" ? DEFAULT_LOCALE : locale);
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Locale {
  return useContext(LocaleContext);
}
