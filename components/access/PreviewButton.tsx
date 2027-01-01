"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { Eye, KeyRound, X } from "lucide-react";
import { redeemFreePassAction, type FreePassState } from "@/app/actions/saved-tests";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";
import { PREVIEW_ITEMS } from "@/lib/preview";

/**
 * "Önizle" on anything paid the learner doesn't have yet. It asks first: an access code (a free
 * pass from a teacher, school or campaign opens everything) or a preview of the first items.
 */
export function PreviewButton({ name, previewHref, signedIn, className, itemWord }: {
  name: string;
  /** Where the preview opens (the exam's lessons, a book's first pages…). */
  previewHref: string;
  signedIn: boolean;
  className?: string;
  /** What the preview counts, e.g. "konu" / "topics"; shown as "İlk 2 konu". */
  itemWord?: [string, string];
}) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"choose" | "code">("choose");
  const [state, action, pending] = useActionState(redeemFreePassAction, { status: "idle" } as FreePassState);
  const first = useRef<HTMLButtonElement>(null);
  const word = itemWord ? L(...itemWord) : L("bölüm", "parts");
  const signIn = (next: string) => `/sign-in?next=${encodeURIComponent(next)}`;

  useEffect(() => {
    if (!open) return;
    first.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button type="button" onClick={() => { setMode("choose"); setOpen(true); }} className={className ?? "inline-flex items-center gap-1.5 rounded-full border-2 border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-2 text-sm font-black hover:border-[color:var(--accent)]"}>
        <Eye size={16} aria-hidden="true" /> {L("Önizle", "Preview")}
      </button>
      {open ? (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/50 p-4" onClick={() => setOpen(false)}>
          <section role="dialog" aria-modal="true" aria-labelledby="preview-title" className="relative w-full max-w-md rounded-3xl bg-[color:var(--surface)] p-6 text-left shadow-[0_24px_60px_rgba(15,23,42,.35)] sm:p-8" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={() => setOpen(false)} aria-label={L("Kapat", "Close")} className="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-[color:var(--canvas)]"><X size={16} aria-hidden="true" /></button>
            <h2 id="preview-title" className="pr-10 text-xl font-black">{name}</h2>
            {state.status === "ok" ? (
              <div className="mt-4 space-y-4">
                <p role="status" className="rounded-2xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">{state.message}</p>
                <a href={previewHref} className="primary-button w-full justify-center">{L("Hemen başla", "Start now")}</a>
              </div>
            ) : mode === "choose" ? (
              <div className="mt-5 grid gap-3">
                <button ref={first} type="button" onClick={() => setMode("code")} className="flex items-start gap-3 rounded-2xl border-2 border-[color:var(--border)] p-4 text-left hover:border-[color:var(--accent)]">
                  <KeyRound className="mt-0.5 shrink-0 text-[color:var(--accent-strong)]" aria-hidden="true" />
                  <span><span className="block font-black">{L("Erişim kodum var", "I have an access code")}</span><span className="text-sm text-[color:var(--muted)]">{L("Öğretmeninden, okulundan ya da bir kampanyadan aldığın kodla hepsini aç.", "Unlock everything with a code from your teacher, school or a campaign.")}</span></span>
                </button>
                <Link href={signedIn ? previewHref : `/register?next=${encodeURIComponent(previewHref)}`} className="flex items-start gap-3 rounded-2xl border-2 border-[color:var(--border)] p-4 hover:border-[color:var(--accent)]">
                  <Eye className="mt-0.5 shrink-0 text-[color:var(--accent-strong)]" aria-hidden="true" />
                  <span><span className="block font-black">{L("Önizlemek istiyorum", "Let me preview")}</span><span className="text-sm text-[color:var(--muted)]">{L(`İlk ${PREVIEW_ITEMS} ${word} ücretsiz açık; devamı için bir plan seçebilirsin.`, `The first ${PREVIEW_ITEMS} ${word} are free; choose a plan for the rest.`)}{signedIn ? "" : L(" Önce ücretsiz üye olursun.", " You sign up for free first.")}</span></span>
                </Link>
              </div>
            ) : !signedIn ? (
              <div className="mt-5 space-y-3">
                <p className="text-sm text-[color:var(--muted)]">{L("Kodunu kullanmak için önce giriş yap; kodun hesabına tanımlanır.", "Sign in first to use your code; it is added to your account.")}</p>
                <Link href={signIn(previewHref)} className="primary-button w-full justify-center">{L("Giriş yap", "Sign in")}</Link>
                <Link href={`/register?next=${encodeURIComponent(previewHref)}`} className="secondary-button w-full justify-center">{L("Ücretsiz üye ol", "Sign up free")}</Link>
              </div>
            ) : (
              <form action={action} className="mt-5 space-y-3">
                <label htmlFor="access-code" className="block text-sm font-bold">{L("Erişim kodun", "Your access code")}</label>
                <input id="access-code" name="code" required autoComplete="off" autoCapitalize="characters" maxLength={40} className="auth-input w-full uppercase tracking-widest" placeholder="NETFENER-XXXX" />
                {state.status === "error" ? <p role="alert" className="text-sm font-semibold text-[color:var(--danger)]">{state.message}</p> : null}
                <button type="submit" disabled={pending} className="primary-button w-full justify-center">{pending ? L("Kontrol ediliyor…", "Checking…") : L("Kodu kullan", "Use the code")}</button>
                <button type="button" onClick={() => setMode("choose")} className="ghost-button w-full justify-center text-sm">{L("← Geri", "← Back")}</button>
              </form>
            )}
          </section>
        </div>
      ) : null}
    </>
  );
}
