"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { Lightbulb, X } from "lucide-react";
import { sendSuggestionAction, type SuggestionState } from "@/app/actions/suggestions";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";

const MAX = 3000;
const MAX_SHOTS = 3;

/** Shrinks a screenshot in the browser (max 1600px wide, JPEG) so three fit in one upload. */
async function shrink(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / bitmap.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return await new Promise<Blob>((resolve) => canvas.toBlob((b) => resolve(b ?? file), "image/jpeg", 0.82));
  } catch {
    return file;
  }
}

/** "Suggestion to Netfener": opens a small form; the Super Admin receives it. */
export function SuggestionButton({ className = "dashboard-nav-item w-full" }: { className?: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, action, pending] = useActionState(sendSuggestionAction, { status: "idle" } as SuggestionState);
  const form = useRef<HTMLFormElement>(null);
  const [shotError, setShotError] = useState<string | null>(null);
  useEffect(() => {
    if (state.status === "sent") form.current?.reset();
  }, [state]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setShotError(null);
    const data = new FormData(event.currentTarget);
    const files = data.getAll("screenshots").filter((f): f is File => f instanceof File && f.size > 0);
    if (files.length > MAX_SHOTS) {
      setShotError(L(`En fazla ${MAX_SHOTS} ekran görüntüsü ekleyebilirsin.`, `You can add at most ${MAX_SHOTS} screenshots.`));
      return;
    }
    data.delete("screenshots");
    for (const [i, file] of files.entries()) data.append("screenshots", await shrink(file), `screenshot-${i + 1}.jpg`);
    startTransition(() => action(data));
  }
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
        <form ref={form} onSubmit={submit} className="space-y-3 p-5">
          <div className="flex items-start justify-between gap-3">
            <h2 id="suggestion-title" className="text-lg font-black">{L("Netfener’e öneri", "Suggestion to Netfener")}</h2>
            <button type="button" onClick={() => dialog.current?.close()} aria-label={L("Kapat", "Close")} className="rounded p-1 focus-ring"><X size={18} aria-hidden="true" /></button>
          </div>
          <p className="text-sm text-[color:var(--muted)]">{L("Bir fikir, eksik ya da sorun mu var? Yaz; doğrudan Netfener yönetimine ulaşır.", "An idea, something missing or a problem? Write it here; it goes straight to Netfener’s management.")}</p>
          <input type="hidden" name="page" value={pathname} />
          <label htmlFor="suggestion-body" className="sr-only">{L("Önerin", "Your suggestion")}</label>
          <textarea id="suggestion-body" name="suggestion" required minLength={5} maxLength={MAX} rows={6} className="auth-input w-full" placeholder={L("Önerin…", "Your suggestion…")} />
          <label className="block text-sm font-semibold">
            {L(`Ekran görüntüsü (isteğe bağlı, en fazla ${MAX_SHOTS})`, `Screenshots (optional, up to ${MAX_SHOTS})`)}
            <input type="file" name="screenshots" accept="image/png,image/jpeg,image/webp" multiple className="mt-1 block w-full text-sm font-normal" />
            <span className="mt-1 block text-xs font-normal text-[color:var(--muted)]">{L("Ekran görüntüleri 72 saat içinde sunucudan otomatik olarak silinir; yazdığın öneri kalır.", "Screenshots are deleted from the server automatically within 72 hours; your written suggestion stays.")}</span>
          </label>
          {shotError ? <p role="alert" className="text-sm font-semibold text-red-700">{shotError}</p> : null}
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
