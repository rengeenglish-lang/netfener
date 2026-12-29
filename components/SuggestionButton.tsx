"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { ImagePlus, Lightbulb, X } from "lucide-react";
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
export function SuggestionButton({ className = "dashboard-nav-item w-full", compact = false }: { className?: string; compact?: boolean }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, action, pending] = useActionState(sendSuggestionAction, { status: "idle" } as SuggestionState);
  const form = useRef<HTMLFormElement>(null);
  const [shotError, setShotError] = useState<string | null>(null);
  const [shots, setShots] = useState<{ file: File; url: string }[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (state.status === "sent") form.current?.reset();
  }, [state]);
  // A sent suggestion clears its screenshots (state adjusted during render, as React recommends).
  const [seenState, setSeenState] = useState(state);
  if (seenState !== state) {
    setSeenState(state);
    if (state.status === "sent" && shots.length) {
      shots.forEach((s) => URL.revokeObjectURL(s.url));
      setShots([]);
    }
  }

  /** Adds images from the picker, a drop or a paste, up to the limit. */
  function addShots(list: FileList | File[] | null | undefined) {
    const images = Array.from(list ?? []).filter((f) => /^image\/(png|jpeg|webp)$/.test(f.type));
    if (!images.length) return;
    setShotError(null);
    setShots((old) => {
      const room = MAX_SHOTS - old.length;
      if (images.length > room) setShotError(L(`En fazla ${MAX_SHOTS} ekran görüntüsü ekleyebilirsin.`, `You can add at most ${MAX_SHOTS} screenshots.`));
      return [...old, ...images.slice(0, Math.max(room, 0)).map((file) => ({ file, url: URL.createObjectURL(file) }))];
    });
  }
  function removeShot(index: number) {
    setShots((old) => {
      URL.revokeObjectURL(old[index].url);
      return old.filter((_, i) => i !== index);
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setShotError(null);
    const data = new FormData(event.currentTarget);
    data.delete("screenshots");
    for (const [i, shot] of shots.entries()) data.append("screenshots", await shrink(shot.file), `screenshot-${i + 1}.jpg`);
    startTransition(() => action(data));
  }
  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()} className={className}>
        <Lightbulb size={compact ? 15 : 18} aria-hidden="true" className="shrink-0" />
        {compact ? <span aria-hidden="true">{L("Öneri", "Suggest")}</span> : null}
        <span className={compact ? "sr-only" : ""}>{L("Netfener’e öneri gönder", "Send a suggestion")}</span>
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="suggestion-title"
        className="m-auto w-[min(520px,calc(100vw-32px))] rounded-2xl border-0 bg-[color:var(--surface)] p-0 text-[color:var(--foreground)] shadow-2xl backdrop:bg-black/50"
        onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}
      >
        <form ref={form} onSubmit={submit} onPaste={(e) => addShots(e.clipboardData?.files)} className="space-y-3 p-5">
          <div className="flex items-start justify-between gap-3">
            <h2 id="suggestion-title" className="text-lg font-black">{L("Netfener’e öneri", "Suggestion to Netfener")}</h2>
            <button type="button" onClick={() => dialog.current?.close()} aria-label={L("Kapat", "Close")} className="rounded p-1 focus-ring"><X size={18} aria-hidden="true" /></button>
          </div>
          <p className="text-sm text-[color:var(--muted)]">{L("Bir fikir, eksik ya da sorun mu var? Yaz; doğrudan Netfener yönetimine ulaşır.", "An idea, something missing or a problem? Write it here; it goes straight to Netfener’s management.")}</p>
          <input type="hidden" name="page" value={pathname} />
          <label htmlFor="suggestion-body" className="sr-only">{L("Önerin", "Your suggestion")}</label>
          <textarea id="suggestion-body" name="suggestion" required minLength={5} maxLength={MAX} rows={6} className="auth-input w-full" placeholder={L("Önerin…", "Your suggestion…")} />
          <div>
            <input ref={picker} type="file" accept="image/png,image/jpeg,image/webp" multiple className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => { addShots(e.target.files); e.target.value = ""; }} />
            {shots.length < MAX_SHOTS ? (
              <button
                type="button"
                onClick={() => picker.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => { e.preventDefault(); setDragOver(false); addShots(e.dataTransfer.files); }}
                className={`flex w-full items-center gap-3 rounded-xl border-2 border-dashed px-4 py-4 text-left transition-colors focus-ring ${dragOver ? "border-[color:var(--brand)] bg-[color:var(--brand-soft)]" : "border-[color:var(--brand)]/60 bg-[color:var(--brand-soft)]/50 hover:bg-[color:var(--brand-soft)]"}`}
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[color:var(--brand)] text-white"><ImagePlus size={22} aria-hidden="true" /></span>
                <span>
                  <span className="block text-sm font-black text-[color:var(--brand)]">{L("Ekran görüntüsü ekle", "Add a screenshot")}</span>
                  <span className="block text-xs text-[color:var(--muted)]">{L(`Tıkla, sürükle-bırak ya da yapıştır (Ctrl+V). En fazla ${MAX_SHOTS}.`, `Click, drag and drop, or paste (Ctrl+V). Up to ${MAX_SHOTS}.`)}</span>
                </span>
              </button>
            ) : null}
            {shots.length ? (
              <ul className="mt-2 flex flex-wrap gap-2" aria-label={L("Eklenen ekran görüntüleri", "Added screenshots")}>
                {shots.map((s, i) => (
                  <li key={s.url} className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element -- local preview of the chosen file */}
                    <img src={s.url} alt={L(`Ekran görüntüsü ${i + 1}`, `Screenshot ${i + 1}`)} className="h-20 w-28 rounded-lg border object-cover" />
                    <button type="button" onClick={() => removeShot(i)} aria-label={L(`Ekran görüntüsü ${i + 1}’i kaldır`, `Remove screenshot ${i + 1}`)} className="absolute -right-2 -top-2 grid size-6 place-items-center rounded-full bg-slate-900 text-white shadow focus-ring"><X size={14} aria-hidden="true" /></button>
                  </li>
                ))}
              </ul>
            ) : null}
            <p className="mt-1.5 text-xs text-[color:var(--muted)]">{L("Ekran görüntüleri 72 saat içinde sunucudan otomatik olarak silinir; yazdığın öneri kalır.", "Screenshots are deleted from the server automatically within 72 hours; your written suggestion stays.")}</p>
          </div>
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
