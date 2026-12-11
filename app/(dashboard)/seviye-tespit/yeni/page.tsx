import type { Metadata } from "next";
import Link from "next/link";
import { getAuthContext } from "@/server/auth/context";
import { db } from "@/server/db";
import { startNewLevelTestAction } from "@/app/actions/level-test";
import { hasLiveDiagnostic } from "@/lib/diagnostics/exam-family";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Yeni Seviye Tespit Sınavı", "New Placement Test") };
}

const OPTIONS = [
  {
    title: "IELTS / TOEFL / PTE Seviye Testi",
    titleEn: "IELTS / TOEFL / PTE Level Test",
    copy: "Akademik okuma becerini ölçer. Sonucun CEFR seviyesi (A1–C2) olarak gösterilir.",
    copyEn: "Measures your academic reading. Your result is shown as a CEFR level (A1–C2).",
    codes: ["IELTS", "TOEFL", "PTE"],
  },
  {
    title: "YDS & YÖKDİL Seviye Testi",
    titleEn: "YDS & YÖKDİL Level Test",
    copy: "Kelime, dil bilgisi, çeviri ve okuma sorularıyla eksik konularını belirler.",
    copyEn: "Finds the topics you are missing with vocabulary, grammar, translation and reading questions.",
    codes: ["YDS", "YOKDIL_SOSYAL", "YOKDIL_SAGLIK", "YOKDIL_FEN"],
  },
] as const;

export default async function NewLevelTestPage({ searchParams }: { searchParams: Promise<{ hata?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  const { hata } = await searchParams;
  const exams = await db.examType.findMany({ where: { active: true, code: { not: "ESOL" } }, orderBy: { displayOrder: "asc" } });

  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <Link href="/seviye-tespit" className="ghost-button mb-4 -ml-4">{L("← Seviye Tespit", "← Placement test")}</Link>
      <p className="eyebrow">{L("Yeni Test", "New test")}</p>
      <h1 className="page-title">{L("Hangi seviye testini çözmek istersin?", "Which level test do you want to take?")}</h1>
      {hata ? (
        <p role="alert" className="mt-4 rounded-xl bg-amber-50 p-4 text-sm font-semibold text-amber-800">
          {L("Bu sınav için seviye tespit soruları henüz hazır değil. Lütfen başka bir sınav seç.", "Placement questions for this exam aren't ready yet. Please choose another exam.")}
        </p>
      ) : null}
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        <section className="dashboard-panel flex flex-col">
          <h2 className="text-xl font-extrabold">{L("Genel İngilizce Seviye Testi", "General English Level Test")}</h2>
          <p className="mt-2 text-sm leading-6 text-[color:var(--muted)]">{L("General English · CEFR A1–C2. Günlük İngilizce dil bilgisi ve kelime becerini 30 soruyla ölç; yaklaşık 10 dakikada tahmini seviyeni öğren.", "General English · CEFR A1–C2. Measure your everyday English grammar and vocabulary with 30 questions and get your estimated level in about 10 minutes.")}</p>
          <Link href="/seviye-tespit/genel-ingilizce" className="secondary-button mt-5 justify-between">{L("Genel İngilizce testine başla", "Start the General English test")} <span aria-hidden="true">→</span></Link>
        </section>
        {OPTIONS.map((option) => (
          <section key={option.title} className="dashboard-panel flex flex-col">
            <h2 className="text-xl font-extrabold">{locale === "en" ? option.titleEn : option.title}</h2>
            <p className="mt-2 text-sm leading-6 text-[color:var(--muted)]">{locale === "en" ? option.copyEn : option.copy}</p>
            <div className="mt-5 grid gap-2">
              {exams
                .filter((exam) => (option.codes as readonly string[]).includes(exam.code))
                .map((exam) => (
                  <form key={exam.id} action={startNewLevelTestAction.bind(null, exam.slug)}>
                    <button type="submit" disabled={!hasLiveDiagnostic(exam.code)} className="secondary-button w-full justify-between">
                      {exam.name} <span aria-hidden="true">→</span>
                    </button>
                  </form>
                ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
