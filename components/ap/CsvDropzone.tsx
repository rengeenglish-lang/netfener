"use client";

import { useRef, useState } from "react";
import { FileSpreadsheet } from "lucide-react";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

/**
 * A file input you can drop a CSV onto (or click to choose one). With autoSubmit the form is sent
 * as soon as a file is dropped or chosen, so "drop the file" is the whole step.
 */
export function CsvDropzone({ name = "file", autoSubmit = false, hint }: { name?: string; autoSubmit?: boolean; hint?: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [fileName, setFileName] = useState("");

  function picked(files: FileList | null) {
    const file = files?.[0];
    if (!file || !input.current) return;
    if (!/\.csv$/i.test(file.name) && file.type !== "text/csv") {
      setFileName("");
      input.current.value = "";
      alert(L("Lütfen bir .csv dosyası bırakın.", "Please drop a .csv file."));
      return;
    }
    setFileName(file.name);
    if (autoSubmit) input.current.form?.requestSubmit();
  }

  return (
    <label
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (!input.current || !e.dataTransfer.files.length) return;
        const dt = new DataTransfer();
        dt.items.add(e.dataTransfer.files[0]);
        input.current.files = dt.files;
        picked(dt.files);
      }}
      className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-colors ${over ? "border-[color:var(--brand)] bg-[color:var(--brand-soft)]" : "border-[color:var(--border-strong)] hover:bg-[color:var(--canvas)]"}`}
    >
      <FileSpreadsheet size={32} aria-hidden="true" className="text-[color:var(--muted)]" />
      <span className="text-sm font-bold">{fileName ? fileName : L("CSV dosyasını buraya bırakın ya da seçmek için tıklayın", "Drop a CSV file here, or click to choose one")}</span>
      {hint ? <span className="text-xs text-[color:var(--muted)]">{hint}</span> : null}
      <input ref={input} type="file" name={name} accept=".csv,text/csv" required className="sr-only" onChange={(e) => picked(e.target.files)} />
    </label>
  );
}
