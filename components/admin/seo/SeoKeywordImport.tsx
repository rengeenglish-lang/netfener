"use client";
import { useActionState } from "react";
import { importKeywordsAction, type KeywordState } from "@/app/actions/admin-seo-keywords";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";
const initial: KeywordState = { message: "", ok: false };
export function SeoKeywordImport() {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(importKeywordsAction, initial);
  return (
    <form action={action} className="space-y-3">
      {locale === "en" ? (
        <p className="text-sm">
          One keyword per line (60 at most): <code>anahtar kelime | amaç | sınav | not</code>. Intent, exam and note are optional
          (intent, written in Turkish: bilgi, hazırlık, pratik, karşılaştırma, satın alma; exam: IELTS, TOEFL, PTE, YDS, YOKDIL_SAGLIK, YOKDIL_FEN, YOKDIL_SOSYAL).
          Order matters: generation starts from the top of the list. Lines starting with # are ignored.
        </p>
      ) : (
        <p className="text-sm">
          Her satıra bir anahtar kelime yazın (en çok 60): <code>anahtar kelime | amaç | sınav | not</code>. Amaç, sınav ve not isteğe bağlıdır
          (amaç: bilgi, hazırlık, pratik, karşılaştırma, satın alma; sınav: IELTS, TOEFL, PTE, YDS, YOKDIL_SAGLIK, YOKDIL_FEN, YOKDIL_SOSYAL).
          Sıra önemlidir: üretim, listenin başındaki kelimelerden başlar. # ile başlayan satırlar yok sayılır.
        </p>
      )}
      <textarea name="keywords" required rows={10} maxLength={30000} className="block w-full rounded-lg border p-3 font-mono text-sm focus-ring" />
      <button disabled={pending} className="primary-button">{pending ? L("İçe aktarılıyor…", "Importing…") : L("İçe aktar", "Import")}</button>
      {state.message ? <p role={state.ok ? "status" : "alert"}>{state.message}</p> : null}
    </form>
  );
}
