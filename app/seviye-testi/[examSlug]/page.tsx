import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { getPublicLevelExam, samplePublicExamQuestions } from "@/server/services/public-level-test.service";
import { PublicLevelTest } from "@/components/level-test/PublicLevelTest";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

// A new random sample on every visit.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ examSlug: string }> }): Promise<Metadata> {
  const locale = await getLocale();
  const exam = await getPublicLevelExam((await params).examSlug).catch(() => null);
  if (!exam) return {};
  return {
    title: t(locale, `Ücretsiz ${exam.name} Seviye Testi`, `Free ${exam.name} Level Test`),
    description: t(locale, `Üye olmadan ücretsiz ${exam.name} seviye testi çöz; doğru sayını ve eksik konularını hemen gör.`, `Take a free ${exam.name} level test without signing up; see your score and the topics you're missing at once.`),
    alternates: { canonical: `/seviye-testi/${exam.slug}` },
  };
}

export default async function PublicExamLevelTestPage({ params }: { params: Promise<{ examSlug: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const exam = await getPublicLevelExam((await params).examSlug);
  if (!exam) notFound();
  const [questions, session] = await Promise.all([samplePublicExamQuestions(exam), auth().catch(() => null)]);
  return (
    <main id="main-content" className="mx-auto w-full max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <Link href="/seviye-testi" className="ghost-button mb-4 -ml-4">{L("← Seviye testleri", "← Level tests")}</Link>
        <p className="eyebrow">{L("Ücretsiz seviye testi", "Free level test")}</p>
        <h1 className="page-title">{L(`${exam.name} Seviye Testi`, `${exam.name} Level Test`)}</h1>
        <p className="page-copy">{L(`${questions.length} soru. Her konudan birkaç soru gelir; sonunda doğru sayını ve konu konu eksiklerini görürsün.`, `${questions.length} questions. A few come from every topic; at the end you'll see your score and your gaps topic by topic.`)}</p>
      </div>
      {questions.length ? (
        <PublicLevelTest testKey={exam.slug} questions={questions} signedIn={Boolean(session?.user)} />
      ) : (
        <p className="dashboard-panel text-sm">{L("Bu sınavın soruları şu anda hazırlanıyor. Genel İngilizce testini deneyebilirsin.", "Questions for this exam are being prepared. You can try the General English test.")} <Link href="/seviye-testi/genel-ingilizce" className="font-bold underline">{L("Genel İngilizce", "General English")}</Link></p>
      )}
    </main>
  );
}
