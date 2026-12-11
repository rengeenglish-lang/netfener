import { QuestionRenderer, type RunnerQuestion } from "@/components/diagnostics/QuestionRenderer";
import { ExamTimer } from "@/components/diagnostics/ExamTimer";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function DiagnosticRunner({
  attemptId,
  question,
  index,
  total,
  kind,
  topicName,
  startedAt,
  timeLimitMinutes,
  mockSetNumber,
}: {
  attemptId: string;
  question: RunnerQuestion;
  index: number;
  total: number;
  kind: "FULL_DIAGNOSTIC" | "MASTERY_CHECK" | "PRACTICE" | "MOCK_EXAM";
  topicName?: string;
  startedAt?: string;
  timeLimitMinutes?: number;
  mockSetNumber?: number | null;
}) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const heading =
    kind === "MASTERY_CHECK"
      ? `${L("Konu Kontrolü", "Topic check")}${topicName ? ` · ${topicName}` : ""}`
      : kind === "PRACTICE"
        ? `${L("Pratik", "Practice")}${topicName ? ` · ${topicName}` : L(" · Karma Sorular", " · Mixed questions")}`
        : kind === "MOCK_EXAM"
          ? `${L("Deneme Sınavı", "Mock exam")}${mockSetNumber ? ` ${mockSetNumber}` : ""}`
          : L("Seviye Tespit Sınavı", "Placement test");
  return (
    <div className="mx-auto w-full max-w-2xl space-y-4">
      <p className="eyebrow text-center">{heading}</p>
      {kind === "MOCK_EXAM" && startedAt && timeLimitMinutes ? (
        <ExamTimer attemptId={attemptId} startedAt={startedAt} timeLimitMinutes={timeLimitMinutes} />
      ) : null}
      <QuestionRenderer attemptId={attemptId} question={question} index={index} total={total} />
    </div>
  );
}
