import Link from "next/link";
import { CheckCircle2, XCircle, MinusCircle } from "lucide-react";
import { startPracticeAction } from "@/app/actions/diagnostic-attempt";

import { displayOptions, relabelExplanation } from "@/lib/diagnostics/option-order";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

type Item = {
  question: { id: string; questionType: string; prompt: string; options: unknown; correctAnswer: string | null; explanation: string | null };
  response: { answerRaw: string | null; isCorrect: boolean | null; gradingStatus: string | null; teacherFeedback: string | null; score: unknown } | null;
};

export async function PracticeResults({
  topicName,
  topicId,
  items,
  total,
  correct,
  incorrect,
  pendingReview,
  unanswered,
  percentage,
}: {
  topicName: string | null;
  topicId: string | null;
  items: Item[];
  total: number;
  correct: number;
  incorrect: number;
  pendingReview: number;
  unanswered: number;
  percentage: number;
}) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  return (
    <div className="space-y-8">
      <header className="text-center">
        <p className="eyebrow">Pratik Sonucu</p>
        <h1 className="page-title">{topicName ?? "Karma Sorular"}</h1>
      </header>

      <section className="dashboard-panel">
        <div className={`grid grid-cols-2 gap-4 ${pendingReview > 0 ? "sm:grid-cols-6" : "sm:grid-cols-5"}`}>
          <div className="text-center">
            <p className="text-2xl font-black text-[color:var(--success)]">{correct}</p>
            <p className="text-xs font-bold text-[color:var(--muted)]">{L("Doğru", "Correct")}</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-black text-[color:var(--danger)]">{incorrect}</p>
            <p className="text-xs font-bold text-[color:var(--muted)]">{L("Yanlış", "Wrong")}</p>
          </div>
          {pendingReview > 0 ? (
            <div className="text-center">
              <p className="text-2xl font-black text-[color:var(--accent-strong)]">{pendingReview}</p>
              <p className="text-xs font-bold text-[color:var(--muted)]">{L("İnceleniyor", "Under review")}</p>
            </div>
          ) : null}
          <div className="text-center">
            <p className="text-2xl font-black text-[color:var(--muted)]">{unanswered}</p>
            <p className="text-xs font-bold text-[color:var(--muted)]">{L("Boş", "Blank")}</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-black text-[color:var(--foreground)]">{total}</p>
            <p className="text-xs font-bold text-[color:var(--muted)]">{L("Toplam", "Total")}</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-black text-[color:var(--brand)]">%{percentage}</p>
            <p className="text-xs font-bold text-[color:var(--muted)]">{L("Başarı", "Score")}</p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="section-title !text-lg">{L("Soru İncelemesi", "Question review")}</h2>
        {items.map(({ question, response }, index) => {
          const isFreeResponse = question.questionType === "WRITING_TASK";
          const options = Array.isArray(question.options) ? (question.options as string[]) : [];
          const correctIdx = question.correctAnswer !== null ? Number(question.correctAnswer) : null;
          const chosenIdx = response?.answerRaw !== null && response?.answerRaw !== undefined ? Number(response.answerRaw) : null;
          return (
            <div key={question.id} className="dashboard-panel">
              <div className="mb-3 flex items-center gap-2">
                {response?.isCorrect === true ? (
                  <CheckCircle2 size={18} className="text-[color:var(--success)]" aria-hidden="true" />
                ) : response?.isCorrect === false ? (
                  <XCircle size={18} className="text-[color:var(--danger)]" aria-hidden="true" />
                ) : (
                  <MinusCircle size={18} className="text-[color:var(--muted)]" aria-hidden="true" />
                )}
                <span className="text-xs font-bold text-[color:var(--muted)]">Soru {index + 1}</span>
              </div>
              <p className="font-bold text-[color:var(--foreground)]">{question.prompt}</p>
              {isFreeResponse ? (
                <div className="mt-3 space-y-3">
                  <div className="rounded-lg bg-[color:var(--brand-soft)] px-3 py-2 text-sm text-[color:var(--foreground)]">
                    <p className="mb-1 text-xs font-bold uppercase text-[color:var(--muted)]">{L("Cevabınız", "Your answer")}</p>
                    <p className="whitespace-pre-wrap">{response?.answerRaw || "(Cevap verilmedi)"}</p>
                  </div>
                  {response?.gradingStatus === "PENDING" ? (
                    <p className="text-sm font-semibold text-[color:var(--accent-strong)]">{L("Bu soru öğretmen tarafından inceleniyor.", "A teacher is reviewing this question.")}</p>
                  ) : response?.gradingStatus === "REVIEWED" ? (
                    <div className="rounded-lg bg-[color:var(--success-soft)] px-3 py-2 text-sm text-[color:var(--foreground)]">
                      <p className="mb-1 text-xs font-bold uppercase text-[color:var(--success)]">
                        {L("Öğretmen Değerlendirmesi", "Teacher feedback")}{response?.score !== null && response?.score !== undefined ? ` · ${L("Puan", "Score")}: ${response.score}` : ""}
                      </p>
                      <p className="whitespace-pre-wrap">{response?.teacherFeedback}</p>
                    </div>
                  ) : null}
                </div>
              ) : (
                <ul className="mt-3 space-y-1.5 text-sm">
                  {displayOptions(question.id, options).map(({ option, index: i, letter }) => (
                    <li
                      key={i}
                      className={`rounded-lg px-3 py-2 ${i === correctIdx ? "bg-[color:var(--success-soft)] font-bold text-[color:var(--success)]" : i === chosenIdx ? "bg-[color:var(--danger-soft)] text-[color:var(--danger)]" : "text-[color:var(--muted)]"}`}
                    >
                      {letter}) {option}
                    </li>
                  ))}
                </ul>
              )}
              {question.explanation ? <p className="mt-3 text-sm leading-6 text-[color:var(--muted)]">{relabelExplanation(question.id, options.length, question.explanation)}</p> : null}
            </div>
          );
        })}
      </section>

      <div className="flex flex-wrap justify-center gap-3">
        <form action={startPracticeAction.bind(null, topicId)}>
          <button type="submit" className="primary-button">Tekrar Pratik Yap</button>
        </form>
        <Link href="/dashboard/practice" className="ghost-button">{L("Pratik Sorulara Dön", "Back to practice questions")}</Link>
      </div>
    </div>
  );
}
