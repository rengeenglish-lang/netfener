import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { resultForStudent } from "@/server/services/ap.service";
import { ApPracticeNotice } from "@/components/ap/ApNotice";
import { QuestionIndex, QUESTION_CARD_TARGET } from "@/components/ap/QuestionIndex";
import { AP_HOME } from "@/lib/ap";
import { ApImageById } from "@/components/ap/ApMedia";
import { RichText } from "@/components/ap/RichText";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "AP deneme sonucu", "AP Mock Result") };
}

export default async function ApResultPage({ params }: { params: Promise<{ id: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { id } = await params;
  const user = await getAuthContext();
  if (!user) return null;
  const result = await resultForStudent(user, id).catch(() => null);
  if (!result) notFound();
  return (
    <main lang={locale} className="mx-auto max-w-3xl space-y-6">
      <Link href={AP_HOME} className="text-sm font-bold underline">{L("← AP denemelerim", "← My AP mocks")}</Link>
      <section className="dashboard-panel">
        <p className="eyebrow">{L("Sonuç", "Result")}</p>
        <h1 className="page-title mt-2">{result.mockTitle}</h1>
        <ApPracticeNotice className="mt-2" />
        {result.status === "MARKED" ? (
          <p className="mt-4 text-3xl font-black">{result.score} <span className="text-lg text-[color:var(--muted)]">/ {result.maxScore} {L("puan", "marks")}</span></p>
        ) : result.status === "SUBMITTED" ? (
          <p className="mt-4 rounded-xl bg-sky-50 px-4 py-3 text-sm text-sky-900">{L("Denemeniz gönderildi ve öğretmeninizin değerlendirmesini bekliyor. Sonucunuz hazır olunca bildirim ve e-posta alacaksınız.", "Your mock has been submitted and is waiting for your teacher to mark it. You will get a notification and an email when your result is ready.")}</p>
        ) : (
          <p className="mt-4 text-sm">{L("Bu deneme hâlâ devam ediyor.", "This mock is still in progress.")} <Link href={`/ap/sinav/${result.id}`} className="font-bold underline">{L("Devam et", "Continue")}</Link></p>
        )}
      </section>
      {result.items.length ? (
        <>
        <QuestionIndex items={result.items.map((q, i) => ({ id: q.id, number: i + 1, note: `${q.score} / ${q.marks}` }))} />
        <ol className="space-y-3">
          {result.items.map((q, i) => (
            <li key={q.id} id={`q-${q.id}`} className={`dashboard-panel ${QUESTION_CARD_TARGET}`}>
              <p className="flex justify-between gap-3 text-xs font-bold text-[color:var(--muted)]"><span>{L(`Soru ${i + 1}`, `Question ${i + 1}`)} · {q.type === "MCQ" ? L("Çoktan seçmeli", "Multiple choice") : L("Açık uçlu", "Free response")}</span><span>{q.score} / {q.marks}</span></p>
              {q.stimulus ? <p className="mt-2 whitespace-pre-line rounded-lg bg-slate-50 px-3 py-2 text-sm"><RichText text={q.stimulus} /></p> : null}
              {q.stimulusImageId ? <ApImageById id={q.stimulusImageId} /> : null}
              <p className="mt-2 whitespace-pre-line font-semibold"><RichText text={q.prompt} /></p>
              {q.imageId ? <ApImageById id={q.imageId} /> : null}
              <p className="mt-2 text-sm"><span className="font-bold">{L("Cevabınız: ", "Your answer: ")}</span>{q.type === "MCQ" ? (q.response ? <>{q.response}) <RichText text={q.choices["ABCDEF".indexOf(q.response)] ?? ""} />{q.choiceImageIds["ABCDEF".indexOf(q.response)] ? <ApImageById id={q.choiceImageIds["ABCDEF".indexOf(q.response)]!} /> : null}</> : L("Cevap yok", "No answer")) : <span className="whitespace-pre-line">{q.response || L("Cevap yok", "No answer")}</span>}</p>
              {q.comment ? <p className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-sm"><span className="font-bold">{L("Öğretmen yorumu: ", "Teacher’s comment: ")}</span>{q.comment}</p> : null}
            </li>
          ))}
        </ol>
        </>
      ) : null}
    </main>
  );
}
