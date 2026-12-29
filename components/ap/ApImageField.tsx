"use client";

import { useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";

export type ImageOption = { id: string; label: string };

/** Shrinks a picture in the browser (at most 1600 px wide, JPEG) so several fit in one save. */
async function shrink(file: File): Promise<File> {
  if (file.type === "image/gif") return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / bitmap.width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.9));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}

/**
 * One picture slot on a question (the question, its passage or a choice): choose an image already
 * uploaded to the mock, or upload, paste or drop a new one right here. The new file is sent with
 * the question form and stored when it is saved.
 */
export function ApImageField({ name, fileName, images, value, label, compact = false, disabled = false }: { name: string; fileName: string; images: ImageOption[]; value?: string | null; label: string; compact?: boolean; disabled?: boolean }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const input = useRef<HTMLInputElement>(null);
  const [chosen, setChosen] = useState(value ?? "");
  const [fresh, setFresh] = useState<{ url: string; name: string } | null>(null);
  const [over, setOver] = useState(false);

  const take = async (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/") || !input.current) return;
    const small = await shrink(file);
    const dt = new DataTransfer();
    dt.items.add(small);
    input.current.files = dt.files;
    if (fresh) URL.revokeObjectURL(fresh.url);
    setFresh({ url: URL.createObjectURL(small), name: file.name });
  };
  const clearFresh = () => {
    if (input.current) input.current.value = "";
    if (fresh) URL.revokeObjectURL(fresh.url);
    setFresh(null);
  };
  const preview = fresh?.url ?? (chosen ? `/ap/image/${chosen}` : null);

  return (
    <div
      onPaste={(e) => {
        const file = [...e.clipboardData.files].find((f) => f.type.startsWith("image/"));
        if (file) {
          e.preventDefault();
          void take(file);
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        void take([...e.dataTransfer.files][0]);
      }}
      className={`rounded-lg border border-dashed p-2 ${over ? "border-[color:var(--brand)] bg-[color:var(--brand-soft)]" : "border-slate-300"} ${compact ? "" : "mt-1"}`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold">{label}</span>
        <select name={name} value={fresh ? "" : chosen} disabled={Boolean(fresh)} onChange={(e) => setChosen(e.target.value)} aria-label={`${label}: ${L("yüklenmiş görsel seç", "choose an uploaded image")}`} className="min-w-0 max-w-[16rem] flex-1 rounded-lg border px-2 py-1 text-xs font-normal">
          <option value="">{L("Görsel yok", "No image")}</option>
          {images.map((i) => <option key={i.id} value={i.id}>{i.label}</option>)}
        </select>
        {disabled ? null : (
          <button type="button" onClick={() => input.current?.click()} className="inline-flex items-center gap-1 rounded-lg bg-[color:var(--brand)] px-2.5 py-1 text-xs font-bold text-white focus-ring">
            <ImagePlus size={14} aria-hidden="true" /> {L("Görsel yükle", "Upload image")}
          </button>
        )}
        <input ref={input} type="file" name={fileName} accept="image/png,image/jpeg,image/gif,image/webp" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => void take(e.target.files?.[0])} />
      </div>
      {preview ? (
        <div className="mt-2 flex items-start gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- local preview or access-checked private image */}
          <img src={preview} alt="" className={`${compact ? "max-h-24" : "max-h-40"} max-w-full rounded border bg-white object-contain`} />
          {fresh ? (
            <button type="button" onClick={clearFresh} aria-label={L("Yeni görseli kaldır", "Remove the new image")} className="rounded p-1 focus-ring"><X size={14} aria-hidden="true" /></button>
          ) : null}
          {fresh ? <span className="text-[11px] text-[color:var(--muted)]">{L("Kaydettiğinizde yüklenir.", "Uploaded when you save.")}</span> : null}
        </div>
      ) : disabled ? null : (
        <p className="mt-1 text-[11px] text-[color:var(--muted)]">{L("Ya da bir ekran görüntüsünü buraya yapıştırın veya sürükleyin.", "Or paste or drag a screenshot here.")}</p>
      )}
    </div>
  );
}
