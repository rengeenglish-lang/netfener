"use client";

import { useActionState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { Lightbulb, X } from "lucide-react";
import { sendSuggestionAction, type SuggestionState } from "@/app/actions/suggestions";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";

const MAX = 3000;

/** "Suggestion to Netfener": opens a small form; the Super Admin receives it. */
export function SuggestionButton({ className = "dashboard-nav-item w-full" }: { className?: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, action, pending] = useActionState(sendSuggestionAction, { status: "idle" } as SuggestionState);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.status === "sent") form.current?.reset();
  }, [state]);
  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className={className}>
        <Lightbulb size={18} aria-hidden="true" />
        {L("Netfener’e öneri gönder", "Send a suggestion")}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="suggestion-title"
        className="m-auto w-[min(520px,calc(100vw-32px))] rounded-2xl border-0 bg-[color:var(--surface)] p-0 text-[color:var(--foreground)] shadow-2xl backdrop:bg-black/50"
        onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}
      >
        <form ref={form} action={action} className="space-y-3 p-5">
          <div className="flex items-start justify-between gap-3">
            <h2 id="suggestion-title" className="text-lg font-black">{L("Netfener’e öneri", "Suggestion to Netfener")}</h2>
            <button type="button" onClick={() => dialog.current?.close()} aria-label={L("Kapat", "Close")} className="rounded p-1 focus-ring"><X size={18} aria-hidden="true" /></button>
          </div>
          <p className="text-sm text-[color:var(--muted)]">{L("Bir fikir, eksik ya da sorun mu var? Yaz; doğrudan Netfener yönetimine ulaşır.", "An idea, something missing or a problem? Write it here; it goes straight to Netfener’s management.")}</p>
          <input type="hidden" name="page" value={pathname} />
          <label htmlFor="suggestion-body" className="sr-only">{L("Önerin", "Your suggestion")}</label>
          <textarea id="suggestion-body" name="suggestion" required minLength={5} maxLength={MAX} rows={6} className="auth-input w-full" placeholder={L("Önerin…", "Your suggestion…")} />
          {state.message ? <p role={state.status === "error" ? "alert" : "status"} className={`text-sm font-semibold ${state.status === "error" ? "text-red-700" : "text-emerald-700"}`}>{state.message}</p> : null}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => dialog.current?.close()} className="ghost-button">{L("Kapat", "Close")}</button>
            <button type="submit" disabled={pending} className="primary-button">{pending ? L("Gönderiliyor…", "Sending…") : L("Gönder", "Send")}</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
