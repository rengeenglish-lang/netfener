import type { Metadata } from "next";
import Link from "next/link";
import { Gift } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { wheelClaim } from "@/server/services/wheel.service";
import { applyWheelDiscountAction, claimWheelPassAction } from "@/app/actions/wheel-claim";
import { WHEEL_PRIZES } from "@/lib/wheel-prizes";
import { t } from "@/lib/i18n";
import { getLocale, localizeMessage } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Çark ödülün", "Your wheel prize"), robots: { index: false } };
}

/**
 * The prize email's link. Opening it changes nothing (mail scanners open links too); the button
 * applies the prize: a discount goes into the cart, a free pass is added to the signed-in account.
 */
export default async function WheelPrizePage({ searchParams }: { searchParams: Promise<{ t?: string; hata?: string }> }) {
  const { t: token = "", hata } = await searchParams;
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [claim, user] = await Promise.all([wheelClaim(token), getAuthContext()]);
  const prize = claim ? WHEEL_PRIZES.find((p) => p.id === claim.prize) : null;
  const here = `/cark/odul?t=${encodeURIComponent(token)}`;
  const date = claim?.expiresAt?.toLocaleDateString(locale === "en" ? "en-GB" : "tr-TR", { timeZone: "Europe/Istanbul", day: "numeric", month: "long", year: "numeric" });
  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-xl flex-col justify-center px-4 py-14">
      <section className="panel text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-[color:var(--brand-soft)] text-[color:var(--brand)]"><Gift size={28} aria-hidden="true" /></span>
        {!claim || !prize ? (
          <>
            <h1 className="page-title mt-4">{L("Bu bağlantı geçersiz", "This link is not valid")}</h1>
            <p className="page-copy mt-2">{L("Bağlantıyı e-postadan tam olarak kopyaladığından emin ol.", "Make sure you copied the whole link from the email.")}</p>
          </>
        ) : (
          <>
            <p className="eyebrow mt-4">{L("Çark ödülün", "Your wheel prize")}</p>
            <h1 className="page-title mt-1">{t(locale, prize.title, prize.titleEn)}</h1>
            <p className="mt-3 font-mono text-lg font-black tracking-wider">{claim.code}</p>
            {date ? <p className="mt-1 text-sm text-[color:var(--muted)]">{L(`Son kullanma: ${date}`, `Valid until ${date}`)}</p> : null}
            {hata ? <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">{await localizeMessage(hata)}</p> : null}
            {!claim.usable ? (
              <p className="mt-5 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">{L("Bu kod kullanılmış ya da süresi dolmuş.", "This code has been used or has expired.")}</p>
            ) : claim.freePass ? (
              user ? (
                <form action={claimWheelPassAction.bind(null, token)} className="mt-5">
                  <button type="submit" className="primary-button">{L("Ücretsiz erişimimi hesabıma ekle", "Add the free access to my account")}</button>
                </form>
              ) : (
                <div className="mt-5 space-y-2">
                  <p className="text-sm text-[color:var(--muted)]">{L("Ücretsiz erişimi hesabına eklemek için giriş yap ya da ücretsiz hesap aç.", "Sign in or create a free account to add the free access to it.")}</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    <Link href={`/sign-in?next=${encodeURIComponent(here)}`} className="primary-button">{L("Giriş yap", "Sign in")}</Link>
                    <Link href={`/register?next=${encodeURIComponent(here)}`} className="ghost-button">{L("Ücretsiz hesap aç", "Create a free account")}</Link>
                  </div>
                </div>
              )
            ) : (
              <form action={applyWheelDiscountAction.bind(null, token)} className="mt-5">
                <button type="submit" className="primary-button">{L("İndirimi sepetime uygula", "Apply the discount to my cart")}</button>
                <p className="mt-2 text-xs text-[color:var(--muted)]">{L("Sonra bir plan seç; indirim ödeme adımında düşülür.", "Then pick a plan; the discount comes off at checkout.")}</p>
              </form>
            )}
          </>
        )}
      </section>
    </main>
  );
}
