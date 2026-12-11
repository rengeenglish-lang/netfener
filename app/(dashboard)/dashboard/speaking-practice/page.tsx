import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Mic2 } from "lucide-react";
import { SPEAKING_EXAMS, speakingExam, type SpeakingExam } from "@/lib/speaking-practice";
import { viewerExamAccess } from "@/server/services/exam-access";
import { canOpenExam } from "@/lib/exam-interests";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Konuşma Pratiği", "Speaking Practice") };
}

export default async function SpeakingPracticeIndexPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { allowed } = await viewerExamAccess();
  const exams = (Object.entries(SPEAKING_EXAMS) as [SpeakingExam, (typeof SPEAKING_EXAMS)[SpeakingExam]][]).filter(([slug]) => canOpenExam(allowed, slug));
  return (
    <div>
      <p className="eyebrow">{L("Tarayıcı tabanlı · Ücretsiz", "Browser-based · Free")}</p>
      <h1 className="page-title">{L("Konuşma pratiği", "Speaking practice")}</h1>
      <p className="page-copy">{L("IELTS ve TOEFL konuşma görevlerini süreli olarak yanıtlayın, kaydınızı dinleyin ve anlık akıcılık göstergelerini görün.", "Answer timed IELTS and TOEFL speaking tasks, listen to your recording and see instant fluency indicators.")}</p>
      <div className="mt-8 grid gap-5 md:grid-cols-2">
        {exams.length === 0 ? <p className="text-sm text-[color:var(--muted)]">{L("Konuşma pratiği IELTS ve TOEFL içindir; seçtiğin sınavlarda konuşma bölümü yok.", "Speaking practice is for IELTS and TOEFL; the exams you chose have no speaking section.")}</p> : null}
        {exams.map(([slug, exam]) => (
          <Link key={slug} href={`/dashboard/speaking-practice/${slug}`} className="dashboard-panel group block">
            <div className="relative z-10"><span className="grid size-12 place-items-center rounded-2xl bg-[color:var(--brand-soft)] text-[color:var(--accent)]"><Mic2 /></span><h2 className="mt-5 text-2xl font-extrabold">{exam.name}</h2><p className="mt-2 leading-7 text-[color:var(--muted)]">{speakingExam(slug, locale).description}</p><span className="mt-6 inline-flex items-center gap-2 font-bold text-[color:var(--accent)]">{L("Pratiğe başla", "Start practising")} <ArrowRight size={18} className="transition group-hover:translate-x-1" /></span></div>
          </Link>
        ))}
      </div>
    </div>
  );
}
