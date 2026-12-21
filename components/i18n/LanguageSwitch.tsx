"use client";

import { useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { isApPath } from "@/lib/ap";
import { setLocaleAction } from "@/app/actions/locale";
import { LOCALES, type Locale } from "@/lib/i18n";
import { useLocale } from "./LocaleProvider";

/** TR | EN: switches the language of this area (the AP track, or the rest of the site) and reloads the page in it. */
export function LanguageSwitch({ className = "" }: { className?: string }) {
  const locale = useLocale();
  const router = useRouter();
  const area = isApPath(usePathname() ?? "") ? "ap" : "site";
  const [pending, start] = useTransition();
  const choose = (next: Locale) => {
    if (next === locale || pending) return;
    start(async () => {
      await setLocaleAction(next, area);
      router.refresh();
    });
  };
  return (
    <div role="group" aria-label={locale === "en" ? "Language" : "Dil"} className={`inline-flex shrink-0 items-center rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] p-0.5 text-[11px] font-extrabold ${pending ? "opacity-60" : ""} ${className}`}>
      {LOCALES.map((value) => (
        <button
          key={value}
          type="button"
          lang={value}
          onClick={() => choose(value)}
          aria-pressed={locale === value}
          title={value === "tr" ? "Türkçe" : "English"}
          className={`rounded-full px-2 py-1 leading-none transition ${locale === value ? "bg-[color:var(--brand)] text-white dark:bg-[color:var(--accent)] dark:text-[color:var(--on-accent)]" : "text-[color:var(--muted)] hover:text-[color:var(--foreground)]"}`}
        >
          {value.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
