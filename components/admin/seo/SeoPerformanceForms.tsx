"use client";
import { useActionState } from "react";
import { SeoForm } from "./SeoForm";
import { type PerformanceState, performanceAction } from "@/app/actions/admin-seo-performance";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";
const initial: PerformanceState = { ok: false, message: "" };
const field =
  "mt-1 w-full rounded-lg border border-[color:var(--border)] bg-[color:var(--surface)] p-3 focus-ring";
export function SearchDataForm({ mode, gscConfigured }: { mode: "csv" | "sync"; gscConfigured: boolean }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(performanceAction, initial);
  const disabled = mode === "sync" && !gscConfigured;
  return (
    <SeoForm
      pending={pending}
      className="space-y-3"
      onSave={(f) => {
        f.set("mode", mode);
        action(f);
      }}
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block">
          {L("Veri türü", "Data type")}
          <select name="kind" className={field} defaultValue="PAGES" aria-label={L("Veri türü", "Data type")}>
            <option value="PAGES">{L("Sayfalar", "Pages")}</option>
            <option value="QUERIES">{L("Sorgular", "Queries")}</option>
            {mode === "sync" ? <option value="PAGE_QUERIES">{L("Sayfa + sorgu", "Page + query")}</option> : null}
          </select>
        </label>
        <label className="block">
          {L("Dönem başlangıcı", "Period start")}
          <input type="date" name="start" required className={field} aria-label={L("Dönem başlangıcı", "Period start")} />
        </label>
        <label className="block">
          {L("Dönem bitişi", "Period end")}
          <input type="date" name="end" required className={field} aria-label={L("Dönem bitişi", "Period end")} />
        </label>
      </div>
      {mode === "csv" ? (
        <label className="block">
          {L("Search Console dışa aktarımı (CSV metni)", "Search Console export (CSV text)")}
          <textarea name="csv" rows={8} required className={field} aria-label={L("CSV metni", "CSV text")} placeholder="Sayfa,Tıklamalar,Gösterimler,TO,Konum" />
        </label>
      ) : null}
      <button className="primary-button" disabled={pending || disabled}>
        {pending ? L("Kaydediliyor…", "Saving…") : mode === "csv" ? L("CSV’yi içe aktar", "Import the CSV") : L("Search Console’dan çek", "Fetch from Search Console")}
      </button>
      {disabled ? <p>{L("Bağlı değil: sunucuda kimlik bilgileri tanımlanmadı.", "Not connected: no credentials are set up on the server.")}</p> : null}
      <p role="status">{state.message}</p>
    </SeoForm>
  );
}
