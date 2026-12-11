import type { Metadata } from "next";
import Link from "next/link";
import { getAuthContext } from "@/server/auth/context";
import { PLACEMENT_QUESTIONS } from "@/content/english-placement";
import { submitPlacementAction } from "@/app/actions/speaking-club";
import { CLUB_GROUPS } from "@/lib/speaking-club";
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
        <p className="eyebrow">Speaking Club</p>
        <h1 className="page-title">{L("Genel İngilizce Seviye Testi", "General English Level Test")}</h1>
        <p className="page-copy">
          {locale === "en" ? <>This test places you in Speaking Club <strong>in a group with students at your level</strong>. Depending on your result you join one of the {CLUB_GROUPS.map((g) => g.name).join(", ")} groups. It isn&apos;t graded and isn&apos;t an exam — it&apos;s best to leave questions you don&apos;t know blank. 30 questions, about 10 minutes.</> : <>Bu test, Speaking Club&apos;da <strong>seninle aynı seviyedeki öğrencilerle aynı gruba</strong> yerleşmen için var. Sonucuna göre {CLUB_GROUPS.map((g) => g.name).join(", ")} gruplarından birine katılırsın. Not verilmez, sınav değildir — bilmediğin soruyu boş bırakman en doğrusudur. 30 soru, yaklaşık 10 dakika.</>}
        </p>
      </div>
      <form action={submitPlacementAction} className="space-y-4">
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
          <button type="submit" className="primary-button">{L("Testi bitir ve grubumu göster", "Finish the test and show my group")}</button>
          <Link href="/dashboard/speaking-club" className="ghost-button">{L("Vazgeç", "Cancel")}</Link>
        </div>
      </form>
    </div>
  );
}
