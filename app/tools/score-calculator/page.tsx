import { PageHero } from "@/components/ui/PageHero";
import type { Metadata } from "next";
import { db } from "@/server/db";
import { EXAM_META } from "@/lib/exam-types";
import { ScoreCalculatorForm } from "@/components/tools/ScoreCalculatorForm";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Puan Hesaplama", "Score Calculator") };
}

export default async function ScoreCalculatorPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const exams = await db.examType.findMany({
    where: { active: true, scoreConversionRows: { some: {} } },
    include: { scoreConversionRows: { orderBy: { displayOrder: "asc" } } },
    orderBy: { displayOrder: "asc" },
  });

  const examGroups = exams.map((exam) => ({
    id: exam.id,
    name: exam.name,
    solid: EXAM_META[exam.code].solid,
    rows: exam.scoreConversionRows,
  }));

  return (
    <main className="inner-page mx-auto w-full max-w-[900px] px-4 py-14 sm:px-6 lg:px-8">
      <PageHero>
        <p className="eyebrow">{L("Faydalı Araçlar", "Useful Tools")}</p>
        <h1 className="page-title">{L("YDS ve YÖKDİL Puan Hesaplama Aracı", "YDS and YÖKDİL Score Calculator")}</h1>
        <p className="page-copy">
          {L("Sınavı seç, doğru cevap sayını gir — tahmini puan aralığını hemen gör.", "Choose the exam and enter your number of correct answers to see your estimated score range straight away.")}
        </p>
      </PageHero>
      <div className="mt-8">
        {examGroups.length > 0 ? (
          <ScoreCalculatorForm exams={examGroups} />
        ) : (
          <p className="text-[color:var(--muted)]">
            {L("Puan tabloları yakında eklenecek.", "Score tables are coming soon.")}
          </p>
        )}
      </div>
    </main>
  );
}
