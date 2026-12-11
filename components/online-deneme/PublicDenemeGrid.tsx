"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Lock, Timer } from "lucide-react";
import { AddTestButton } from "@/components/saved-tests/AddTestButton";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

/** open: go straight in · guest: ask to sign up / sign in · plan: signed in but needs a paid plan. */
export type TileState = "open" | "guest" | "plan";

export type PublicTile = { local: number; title: string; href: string; free: boolean; released: boolean; state: TileState; testRef: string; saved: boolean };
export type PublicBatch = { label: string; tiles: PublicTile[] };

export function PublicDenemeGrid({ batches, signedIn }: { batches: PublicBatch[]; signedIn: boolean }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [picked, setPicked] = useState<PublicTile | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!picked) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPicked(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [picked]);

  const next = picked ? encodeURIComponent(picked.href) : "";

  return (
    <>
      {batches.map((batch) => (
        <section key={batch.label} className="mt-8" aria-label={batch.label}>
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-extrabold text-[color:var(--foreground)]">{batch.label}</h2>
            {batch.tiles.every((t) => !t.released) ? <span className="text-xs font-bold text-[color:var(--muted)]">{L("Yakında", "Coming soon")}</span> : null}
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {batch.tiles.map((tile) => {
              if (!tile.released) {
                return (
                  <div key={tile.local} className="flex items-center justify-between rounded-2xl border border-dashed border-[color:var(--border)] p-4 text-[color:var(--muted)]">
                    <span className="font-bold">{L("Deneme", "Mock")} {tile.local}</span>
                    <Lock size={14} aria-label={L("yakında", "coming soon")} />
                  </div>
                );
              }
              const body = (
                <>
                  <span className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 font-extrabold text-[color:var(--foreground)]">
                    <span className="whitespace-nowrap">{L("Deneme", "Mock")} {tile.local}</span>
                    {tile.free ? (
                      <span className="rounded-full bg-[color:var(--success-soft)] px-2 py-0.5 text-[0.65rem] font-extrabold uppercase tracking-wide text-[color:var(--success)]">{L("Ücretsiz", "Free")}</span>
                    ) : tile.state !== "open" ? (
                      <Lock size={14} className="text-[color:var(--muted)]" aria-label="Plan gerekli" />
                    ) : null}
                  </span>
                  <span className="text-xs font-semibold text-[color:var(--muted)]">{L("80 soru · 180 dk", "80 questions · 180 min")}</span>
                </>
              );
              const cls = "flex flex-col gap-1 text-left";
              return (
                <div key={tile.local} className="flex flex-col gap-2 rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] p-4 transition hover:border-[color:var(--accent)] hover:shadow-md">
                  {tile.state === "open" ? (
                    <Link href={tile.href} className={cls}>{body}</Link>
                  ) : (
                    <button type="button" onClick={() => setPicked(tile)} className={cls} aria-haspopup="dialog">{body}</button>
                  )}
                  <AddTestButton testRef={tile.testRef} title={tile.title} saved={tile.saved} signedIn={signedIn} />
                </div>
              );
            })}
          </div>
        </section>
      ))}

      {picked ? (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-4" role="presentation" onClick={(e) => { if (e.target === e.currentTarget) setPicked(null); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="deneme-gate-title" className="relative w-full max-w-md rounded-3xl bg-[color:var(--surface)] p-6 shadow-[0_24px_60px_rgba(15,23,42,.35)] sm:p-8">
            <button ref={closeRef} type="button" onClick={() => setPicked(null)} aria-label={L("Kapat", "Close")} className="absolute right-3 top-3 inline-flex size-10 items-center justify-center rounded-full text-2xl text-[color:var(--muted)] transition hover:bg-[color:var(--border)]">×</button>
            <p className="eyebrow">{picked.title}</p>
            {picked.state === "guest" ? (
              <>
                <h2 id="deneme-gate-title" className="mt-2 text-2xl font-black text-[color:var(--foreground)]">{L("Başlamak için üye ol", "Sign up to start")}</h2>
                <p className="mt-3 text-sm leading-6 text-[color:var(--muted)]">
                  {picked.free
                    ? L("Bu deneme ücretsiz. Ücretsiz bir hesap aç ya da giriş yap; deneme hemen açılır.", "This mock is free. Open a free account or sign in and it opens straight away.")
                    : L("Denemeyi çözmek için önce hesap açmalısın. Bu deneme Deneme Sınavı planlarına dahildir; üye olduktan sonra plan seçebilirsin.", "Open an account first to solve this mock. It is included in the mock exam plans; you can choose a plan after signing up.")}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href={`/register?next=${next}`} className="primary-button"><Timer size={16} aria-hidden="true" /> {L("Üye ol", "Sign up")}</Link>
                  <Link href={`/sign-in?next=${next}`} className="secondary-button">{L("Giriş yap", "Sign in")}</Link>
                </div>
              </>
            ) : (
              <>
                <h2 id="deneme-gate-title" className="mt-2 text-2xl font-black text-[color:var(--foreground)]">{L("Bu deneme planla açılır", "This mock opens with a plan")}</h2>
                <p className="mt-3 text-sm leading-6 text-[color:var(--muted)]">{L("Bu deneme Deneme Sınavı planlarına dahildir. Bir plan seçtiğinde tüm denemeler açılır.", "This mock is included in the mock exam plans. Choosing a plan opens every mock.")}</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href="/dashboard/mock-exam#planlar" className="primary-button">{L("Planları gör", "See the plans")}</Link>
                  <button type="button" onClick={() => setPicked(null)} className="secondary-button">{L("Vazgeç", "Cancel")}</button>
                </div>
              </>
            )}
          </section>
        </div>
      ) : null}
    </>
  );
}
