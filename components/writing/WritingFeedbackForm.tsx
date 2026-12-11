"use client";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2, Sparkles } from "lucide-react";
import { submitWritingFeedbackAction, type WritingFeedbackFormState } from "@/app/actions/writing-feedback";
import { LIMITS, WRITING_KIND_KEYS, countWords, writingKind, type WritingKindKey } from "@/lib/writing-feedback";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

function SubmitButton({ disabled }: { disabled: boolean }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="primary-button w-full sm:w-auto" disabled={disabled || pending} aria-live="polite">
      {pending ? (
        <>
          <Loader2 size={18} className="animate-spin" aria-hidden="true" /> {L("Değerlendiriliyor… (30 saniye kadar sürebilir)", "Assessing… (can take up to 30 seconds)")}
        </>
      ) : (
        <>
          <Sparkles size={18} aria-hidden="true" /> Geri bildirim al
        </>
      )}
    </button>
  );
}

export function WritingFeedbackForm({ defaultKind, remaining, unlimited }: { defaultKind: WritingKindKey; remaining: number; unlimited: boolean }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action] = useActionState<WritingFeedbackFormState, FormData>(submitWritingFeedbackAction, { status: "idle" });
  const [kind, setKind] = useState<WritingKindKey>(defaultKind);
  const [answer, setAnswer] = useState("");
  const info = writingKind(kind, locale);
  const words = countWords(answer);
  const short = info.minWords !== null && words > 0 && words < info.minWords;
  const noAllowance = !unlimited && remaining <= 0;

  return (
    <form action={action} className="panel mt-6 space-y-5">
      <div>
        <label htmlFor="wf-kind" className="label">{L("Görev türü", "Task type")}</label>
        <select id="wf-kind" name="kind" className="auth-input" value={kind} onChange={(e) => setKind(e.target.value as WritingKindKey)}>
          {WRITING_KIND_KEYS.map((k) => (
            <option key={k} value={k}>{writingKind(k, locale).name}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="wf-prompt" className="label">{info.promptLabel}</label>
        <textarea id="wf-prompt" name="taskPrompt" required minLength={LIMITS.promptMin} maxLength={LIMITS.promptMax} rows={4} className="auth-input leading-6" placeholder={L("Soruyu ya da kaynak metni buraya yapıştır.", "Paste the question or source text here.")} />
      </div>

      <div>
        <label htmlFor="wf-answer" className="label">{info.answerLabel}</label>
        <textarea
          id="wf-answer"
          name="answer"
          required
          minLength={LIMITS.answerMin}
          maxLength={LIMITS.answerMax}
          rows={12}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          className="auth-input leading-7"
          placeholder={L("Cevabını buraya yaz ya da yapıştır.", "Write or paste your answer here.")}
        />
        <p className={`mt-1.5 text-xs font-semibold ${short ? "text-amber-700" : "text-[color:var(--muted)]"}`}>
          {words} {L("kelime", "words")}
          {info.minWords !== null ? L(` · bu görev en az ${info.minWords} kelime bekler`, ` · this task expects at least ${info.minWords} words`) : ""}
          {short ? L(" — kısa cevaplar puan kaybeder", " — short answers lose points") : ""}
        </p>
      </div>

      {state.status === "error" && state.message ? (
        <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-3 text-sm font-semibold text-rose-800">{state.message}</p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[color:var(--muted)]">
          {unlimited ? L("Yönetici hesabı: sınırsız", "Admin account: unlimited") : noAllowance ? L("Bu ayki hakkın doldu.", "You have used this month's allowance.") : L(`Bu ay kalan hakkın: ${remaining}`, `Left this month: ${remaining}`)}
        </p>
        <SubmitButton disabled={noAllowance} />
      </div>
    </form>
  );
}
