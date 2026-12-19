"use client";
import { useActionState } from "react";
import { SeoForm } from "./SeoForm";
import { type CompetitorState, competitorAction } from "@/app/actions/admin-seo-competitors";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";
const initial: CompetitorState = { ok: false, message: "" };
const field = "mt-1 w-full rounded-lg border border-[color:var(--border)] bg-[color:var(--surface)] p-3 focus-ring";

function Form({ mode, hidden, children, className }: { mode: string; hidden?: Record<string, string>; children: React.ReactNode; className?: string }) {
  const [state, action, pending] = useActionState(competitorAction, initial);
  return (
    <SeoForm pending={pending} className={className ?? "space-y-3"} onSave={(f) => { f.set("mode", mode); for (const [k, v] of Object.entries(hidden ?? {})) f.set(k, v); action(f); }}>
      {children}
      {state.message ? <p role={state.ok ? "status" : "alert"} className="text-sm">{state.message}</p> : null}
    </SeoForm>
  );
}
export function AddCompetitorForm() {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  return (
    <Form mode="add">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">{L("Rakip adı", "Competitor name")}<input name="name" required minLength={2} maxLength={80} className={field} aria-label={L("Rakip adı", "Competitor name")} /></label>
        <label className="block">{L("Alan adı", "Domain")}<input name="domain" required placeholder={L("ornek.com", "example.com")} className={field} aria-label={L("Rakip alan adı", "Competitor domain")} /></label>
      </div>
      <label className="block">{L("Not (isteğe bağlı)", "Note (optional)")}<input name="notes" maxLength={1000} className={field} aria-label={L("Rakip notu", "Competitor note")} /></label>
      <button className="primary-button">{L("Rakibi ekle", "Add competitor")}</button>
    </Form>
  );
}
export function ImportTopicsForm({ id, name }: { id: string; name: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  return (
    <Form mode="topics" hidden={{ id }}>
      <label className="block">
        {L(`${name} konuları (her satır: Başlık | https://${name}/sayfa)`, `${name} topics (one per line: Title | https://${name}/page)`)}
        <textarea name="text" rows={5} required className={field} aria-label={L(`${name} konu listesi`, `${name} topic list`)} placeholder={L("IELTS speaking part 2 nasıl çalışılır | https://ornek.com/ielts-speaking", "How to study IELTS speaking part 2 | https://example.com/ielts-speaking")} />
      </label>
      <button className="ghost-button">{L("Konuları içe aktar", "Import topics")}</button>
    </Form>
  );
}
export function ToggleCompetitor({ id, active }: { id: string; active: boolean }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  return (
    <Form mode="toggle" hidden={{ id, active: String(!active) }} className="inline">
      <button className="ghost-button text-sm">{active ? L("Pasife al", "Deactivate") : L("Etkinleştir", "Activate")}</button>
    </Form>
  );
}
export function RemoveCompetitor({ id, name }: { id: string; name: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  return (
    <Form mode="remove" hidden={{ id }}>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="confirmed" required className="mt-1" />{L(`${name} ve içe aktarılan konuları silinsin.`, `Delete ${name} and its imported topics.`)}</label>
      <button className="ghost-button text-sm">{L("Rakibi sil", "Delete competitor")}</button>
    </Form>
  );
}
export function TrackGapButton({ title }: { title: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  return (
    <Form mode="track" hidden={{ title }} className="inline">
      <button className="ghost-button text-sm" aria-label={L(`${title} konusunu anahtar kelime olarak ekle`, `Add ${title} as a keyword`)}>{L("Anahtar kelime olarak ekle", "Add as a keyword")}</button>
    </Form>
  );
}
export function SerpForm({ keywords }: { keywords: { id: string; keyword: string }[] }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  return (
    <Form mode="serp">
      <label className="block">{L("Anahtar kelime", "Keyword")}
        <select name="keywordId" required className={field} aria-label={L("SERP anahtar kelimesi", "SERP keyword")}>
          {keywords.map((k) => <option key={k.id} value={k.id}>{k.keyword}</option>)}
        </select>
      </label>
      <label className="block">{L("Gördüğünüz ilk sonuçlar (sırayla; her satır: Başlık | https://site.com/sayfa)", "The first results you see (in order; one per line: Title | https://site.com/page)")}
        <textarea name="text" rows={6} required className={field} aria-label={L("SERP sonuçları", "SERP results")} />
      </label>
      <button className="ghost-button" disabled={!keywords.length}>{L("Sonuçları kaydet", "Save results")}</button>
    </Form>
  );
}
