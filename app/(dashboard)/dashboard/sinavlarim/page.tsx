import type { Metadata } from "next";
import Link from "next/link";
import { getAuthContext } from "@/server/auth/context";
import { getExamInterests, suggestedInterest } from "@/server/services/exam-interests.service";
import { ExamInterestsForm } from "@/components/exam-interests/ExamInterestsForm";
import { examLimit } from "@/server/services/exam-picks.service";
import { dayKey } from "@/lib/engagement";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Sınavlarım", "My Exams") };
}

export default async function MyExamsPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  const saved = await getExamInterests(user.id);
  // First visit: pre-tick the exam of the learner's goal or coaching plan.
  const suggestion = saved.length ? null : await suggestedInterest(user.id);
  const values = saved.length ? saved : suggestion ? [{ code: suggestion, examDate: null }] : [];

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <div>
        <p className="eyebrow">{L("Sınavlarım", "My exams")}</p>
        <h1 className="page-title">{L("Hangi sınavlara hazırlanıyorsun?", "Which exams are you preparing for?")}</h1>
        <p className="page-copy">
          {L("Seçtiğin sınavların geri sayımı her sayfanın üstünde görünür. YDS ve YÖKDİL için ÖSYM takvimindeki en yakın sınav esas alınır; IELTS, TOEFL ve PTE için randevu aldığın tarihi ekle.", "A countdown for your chosen exams appears at the top of every page. For YDS and YÖKDİL the next date on the ÖSYM calendar is used; for IELTS, TOEFL and PTE add the date you booked.")}
        </p>
      </div>
      <ExamInterestsForm values={values} today={dayKey(new Date())} max={await examLimit(user)} />
      {user.role !== "STUDENT" ? (
        <p className="text-sm text-[color:var(--muted)]">{L("Not: Personel hesaplarında içerik kısıtlaması ve geri sayım uygulanmaz.", "Note: Staff accounts have no content restrictions or countdown.")}</p>
      ) : null}
      <p className="text-sm text-[color:var(--muted)]">
        {locale === "en" ? <>See the <Link href="/tools/exam-calendar" className="font-semibold underline">exam calendar</Link> for all dates. Courses and books you bought are always open, whatever you choose here. Your earlier goals are in <Link href="/dashboard/hedeflerim" className="font-semibold underline">Goal History</Link>.</> : <>Tüm tarihler için <Link href="/tools/exam-calendar" className="font-semibold underline">sınav takvimine</Link> göz at. Satın aldığın kurslar ve kitaplar seçimden bağımsız olarak her zaman açıktır. Önceki hedeflerin <Link href="/dashboard/hedeflerim" className="font-semibold underline">Hedef Geçmişim</Link> sayfasında.</>}
      </p>
    </div>
  );
}
