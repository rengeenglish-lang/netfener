"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, ShoppingCart } from "lucide-react";
import { signOutAction } from "@/app/actions/sign-out";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";
import { LanguageSwitch } from "@/components/i18n/LanguageSwitch";

export function MobileNavToggle({ links, isSignedIn, cartCount = 0, favoriteCount = 0 }: { links: readonly { href: string; label: string }[]; isSignedIn: boolean; cartCount?: number; favoriteCount?: number }) {
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <div className="xl:hidden">
      <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="mobile-navigation" aria-label={open ? t(locale, "Menüyü Kapat", "Close menu") : t(locale, "Menüyü Aç", "Open menu")} className="ghost-button px-2.5">
        <span className="text-xl leading-none">{open ? "✕" : "☰"}</span>
      </button>
      {open ? (
        <>
          <div className="fixed inset-0 top-[76px] z-40 bg-black/30" onClick={close} aria-hidden />
          <nav id="mobile-navigation" className="fixed inset-x-0 top-[76px] z-50 flex max-h-[calc(100dvh-76px)] flex-col gap-1 overflow-y-auto border-b border-[color:var(--border)] bg-white px-4 py-4 shadow-lg">
            {/* The phone header has no room for it, so the language switch leads the menu. */}
            <div className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-[color:var(--foreground)]">
              <span>{t(locale, "Dil", "Language")}</span>
              <LanguageSwitch className="text-xs" />
            </div>
            {links.map((link) => (
              <Link key={link.href} href={link.href} onClick={close} className="rounded-xl px-3 py-3 text-sm font-medium text-[color:var(--foreground)] transition hover:bg-[color:var(--brand-soft)]">
                {link.label}
              </Link>
            ))}
            <div className="my-2 border-t border-[color:var(--border)]" />
            <Link href="/dashboard/favoriler" onClick={close} className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-medium text-[color:var(--foreground)] transition hover:bg-[color:var(--brand-soft)]">
              <Heart size={18} aria-hidden="true" />
              {t(locale, "Favorilerim", "My favourites")}
              {favoriteCount ? <span className="rounded-full bg-[color:var(--accent)] px-2 text-[11px] font-semibold leading-5 text-white">{favoriteCount}</span> : null}
            </Link>
            <Link href="/cart" onClick={close} className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-medium text-[color:var(--foreground)] transition hover:bg-[color:var(--brand-soft)]">
              <ShoppingCart size={18} aria-hidden="true" />
              {t(locale, "Sepetim", "My cart")}
              {cartCount ? <span className="rounded-full bg-[color:var(--accent)] px-2 text-[11px] font-semibold leading-5 text-white">{cartCount}</span> : null}
            </Link>
            {isSignedIn ? (
              <>
                <Link href="/dashboard" onClick={close} className="rounded-xl px-3 py-3 text-sm font-medium text-[color:var(--foreground)] transition hover:bg-[color:var(--brand-soft)]">
                  {t(locale, "Hesabım", "My account")}
                </Link>
                <form action={signOutAction} className="mx-3 mt-2">
                  <button type="submit" onClick={close} className="secondary-button w-full justify-center">
                    {t(locale, "Çıkış Yap", "Sign out")}
                  </button>
                </form>
              </>
            ) : (
              <>
                <Link href="/register" onClick={close} className="primary-button mx-3 mt-2 justify-center">
                  {t(locale, "Ücretsiz üye ol", "Sign up free")}
                </Link>
                <Link href="/sign-in" onClick={close} className="secondary-button mx-3 mt-2 justify-center">
                  {t(locale, "Giriş Yap", "Sign in")}
                </Link>
              </>
            )}
          </nav>
        </>
      ) : null}
    </div>
  );
}
