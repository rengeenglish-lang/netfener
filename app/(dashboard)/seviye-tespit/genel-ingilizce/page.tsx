import type { Metadata } from "next";
import Link from "next/link";
import { getAuthContext } from "@/server/auth/context";
import { PLACEMENT_QUESTIONS } from "@/content/english-placement";
import { submitGeneralEnglishAction } from "@/app/actions/general-english";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Genel İngilizce Seviye Testi", "General English Level Test") };
}

/** 30 questions on one page; only prompts and options reach the browser, grading is server-side. */
export default async function PlacementTestPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <Link href="/seviye-tespit/yeni" className="ghost-button mb-4">{L("← Test seçimi", "← Test choice")}</Link>
        <p className="eyebrow">CEFR A1–C2 · General English</p>
        <h1 className="page-title">{L("Genel İngilizce Seviye Testi", "General English Level Test")}</h1>
        <p className="page-copy">
          {L("Günlük İngilizce dil bilgisi ve kelime becerini ölçen 30 soru, yaklaşık 10 dakika. Sorular A1’den C2’ye doğru zorlaşır. Bilmediğin soruları boş bırakabilirsin; boş cevaplar doğru sayılmaz. Sonuç, tahmini bir CEFR seviyesidir; resmî sertifika değildir ve konuşma, dinleme veya yazma becerilerini ölçmez.", "30 questions on everyday English grammar and vocabulary, about 10 minutes. Questions get harder from A1 to C2. You can leave questions you don't know blank; blank answers don't count as correct. The result is an estimated CEFR level, not an official certificate, and it doesn't measure speaking, listening or writing.")}
        </p>
      </div>
      <form action={submitGeneralEnglishAction} className="space-y-4">
        {PLACEMENT_QUESTIONS.map((q, i) => (
          <fieldset key={q.id} className="dashboard-panel">
            <legend className="font-bold">
              {i + 1}. {q.prompt}
            </legend>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {q.options.map((option, oi) => (
                <label key={oi} className="flex cursor-pointer items-center gap-2 rounded-xl border border-[color:var(--border)] px-3 py-2 text-sm has-[:checked]:border-[color:var(--brand)] has-[:checked]:bg-[color:var(--brand)]/5">
                  <input type="radio" name={`q_${q.id}`} value={oi} className="size-4" />
                  {option}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className="primary-button">{L("Testi bitir ve CEFR seviyemi gör", "Finish the test and see my CEFR level")}</button>
          <Link href="/seviye-tespit/yeni" className="ghost-button">{L("Vazgeç", "Cancel")}</Link>
        </div>
      </form>
    </div>
  );
}
