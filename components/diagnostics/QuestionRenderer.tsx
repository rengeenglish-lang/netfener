import { answerAndAdvanceAction } from "@/app/actions/diagnostic-attempt";
import { displayOptions } from "@/lib/diagnostics/option-order";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export type RunnerQuestion = {
  id: string;
  questionType: string;
  prompt: string;
  passageText: string | null;
  audioUrl: string | null;
  options: unknown;
};

export async function QuestionRenderer({ attemptId, question, index, total }: { attemptId: string; question: RunnerQuestion; index: number; total: number }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const options = Array.isArray(question.options) ? (question.options as string[]) : [];
  const isFreeResponse = question.questionType === "WRITING_TASK";
  const boundAction = answerAndAdvanceAction.bind(null, attemptId);

  return (
    <form action={boundAction} className="dashboard-panel space-y-6">
      <div>
        <div className="mb-2 flex items-center justify-between text-xs font-bold text-[color:var(--muted)]">
          <span>Soru {index + 1} / {total}</span>
        </div>
        <progress className="learning-progress w-full" value={index} max={total} aria-label={L("Sınav ilerlemesi", "Test progress")} />
      </div>

      {question.passageText ? (
        <div className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--brand-soft)] p-5 text-sm leading-7 text-[color:var(--foreground)]">
          {question.passageText}
        </div>
      ) : null}

      {question.audioUrl ? (
        <audio controls src={question.audioUrl} className="w-full">
          {L("Tarayıcınız ses oynatmayı desteklemiyor.", "Your browser can't play audio.")}
        </audio>
      ) : null}

      <p className="whitespace-pre-line text-lg font-bold leading-8 text-[color:var(--foreground)] sm:text-xl">{question.prompt}</p>

      <input type="hidden" name="questionId" value={question.id} />

      {isFreeResponse ? (
        <div>
          <label htmlFor="answerRaw" className="mb-2 block text-xs font-bold text-[color:var(--muted)]">
            {L("Cevabınızı buraya yazın — bu soru bir öğretmen tarafından değerlendirilecektir.", "Write your answer here — a teacher will mark this question.")}
          </label>
          <textarea
            id="answerRaw"
            name="answerRaw"
            required
            rows={10}
            className="auth-input"
            placeholder={L("Yanıtınızı buraya yazın…", "Write your answer here…")}
          />
        </div>
      ) : (
        <fieldset className="space-y-3">
          <legend className="sr-only">{L("Seçenekler", "Options")}</legend>
          {displayOptions(question.id, options).map(({ option, index: i, letter }) => (
            <label
              key={i}
              className="focus-within:border-[color:var(--accent)] flex min-h-11 cursor-pointer items-center gap-3 rounded-2xl border border-[color:var(--border)] p-4 text-sm font-semibold text-[color:var(--foreground)] transition hover:border-[color:var(--accent)] hover:bg-[color:var(--brand-soft)]"
            >
              <input type="radio" name="answerRaw" value={String(i)} required className="size-4 accent-[color:var(--accent)]" />
              <span className="grid size-7 shrink-0 place-items-center rounded-full border border-[color:var(--border-strong)] text-xs font-extrabold">
                {letter}
              </span>
              <span>{option}</span>
            </label>
          ))}
        </fieldset>
      )}

      <button type="submit" className="primary-button w-full justify-center sm:w-auto">
        {index + 1 >= total ? "Bitir" : "Sonraki Soru"}
      </button>
    </form>
  );
}
