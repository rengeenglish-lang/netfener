import { viewerExamAccess } from "@/server/services/exam-access";
import { canOpenExam } from "@/lib/exam-interests";
import { OutsideInterestsNotice } from "@/components/exam-interests/OutsideInterestsNotice";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { SpeakingPractice } from "@/components/speaking/SpeakingPractice";
import { isSpeakingExam, SPEAKING_EXAMS } from "@/lib/speaking-practice";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

type Props = { params: Promise<{ exam: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { exam } = await params;
  const locale = await getLocale();
  return { title: isSpeakingExam(exam) ? t(locale, `${SPEAKING_EXAMS[exam].name} Pratiği`, `${SPEAKING_EXAMS[exam].name} Practice`) : t(locale, "Konuşma Pratiği", "Speaking Practice") };
}

export default async function SpeakingPracticePage({ params }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { exam } = await params;
  if (!isSpeakingExam(exam)) notFound();
  const { allowed, interests } = await viewerExamAccess();
  if (!canOpenExam(allowed, exam)) return <OutsideInterestsNotice interests={interests} examName={SPEAKING_EXAMS[exam].name} />;
  return <div><Link href="/dashboard/speaking-practice" className="ghost-button mb-4 -ml-4"><ArrowLeft size={18} /> {L("Sınav seçimine dön", "Back to exam choice")}</Link><SpeakingPractice exam={exam} /></div>;
}
