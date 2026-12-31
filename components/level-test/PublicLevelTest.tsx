"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Mail, RotateCcw } from "lucide-react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";
import { emailLevelResultAction, gradePublicLevelTestAction } from "@/app/actions/public-level-test";
import type { PublicQuestion, PublicResult } from "@/server/services/public-level-test.service";

/**
 * A free level test on one page. Answers stay in the browser until "Finish"; the server grades
 * them and returns the result, which the visitor can then have emailed to them.
 */
export function PublicLevelTest({ testKey, questions, signedIn }: { testKey: string; questions: PublicQuestion[]; signedIn: boolean }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<PublicResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const top = useRef<HTMLDivElement>(null);
  const answered = Object.keys(answers).length;

  // Show a reading passage once, above the first of its questions.
  const firstOfPassage = useMemo(() => {
    const seen = new Set<string>();
    return new Set(questions.filter((q) => q.passageText && !seen.has(q.passageText) && seen.add(q.passageText)).map((q) => q.id));
  }, [questions]);

  const finish = () => {
    setError(null);
    start(async () => {
      const res = await gradePublicLevelTestAction(testKey, questions.map((q) => q.id), answers);
      if (res.ok) {
        setResult(res.result);
        requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
      } else setError(res.message);
    });
  };

  if (result) return <div ref={top} className="scroll-mt-24"><ResultView result={result} signedIn={signedIn} onRetake={() => { setResult(null); setAnswers({}); window.scrollTo({ top: 0 }); }} /></div>;

  return (
    <div ref={top} className="space-y-4">
      <div className="sticky top-16 z-10 rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)]/95 px-4 py-2.5 backdrop-blur">
        <div className="flex items-center justify-between text-xs font-bold text-[color:var(--muted)]">
          <span>{L(`${answered} / ${questions.length} soru cevaplandı`, `${answered} / ${questions.length} questions answered`)}</span>
          <span>{L("Üyelik gerekmez", "No sign-up needed")}</span>
        </div>
        <progress className="learning-progress mt-1.5 w-full" value={answered} max={questions.length} aria-label={L("İlerleme", "Progress")} />
      </div>

      {questions.map((q, i) => (
        <fieldset key={q.id} className="dashboard-panel">
          {q.passageText && firstOfPassage.has(q.id) ? (
            <div lang="en" className="mb-4 whitespace-pre-line rounded-2xl border border-[color:var(--border)] bg-[color:var(--brand-soft)] p-4 text-sm leading-7 text-[color:var(--foreground)]">{q.passageText}</div>
          ) : null}
          {q.audioUrl ? <audio controls src={q.audioUrl} className="mb-3 w-full" /> : null}
          <legend className="sr-only">{L(`Soru ${i + 1}`, `Question ${i + 1}`)}</legend>
          <p className="whitespace-pre-line font-bold leading-7" lang="en">
            <span className="text-[color:var(--muted)]">{i + 1}. </span>
            {q.prompt}
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {q.options.map((o) => (
              <label key={o.index} className="flex cursor-pointer items-start gap-2 rounded-xl border border-[color:var(--border)] px-3 py-2 text-sm has-[:checked]:border-[color:var(--accent)] has-[:checked]:bg-[color:var(--accent-soft)]">
                <input type="radio" name={`q_${q.id}`} className="mt-0.5 size-4 shrink-0" checked={answers[q.id] === o.index} onChange={() => setAnswers((a) => ({ ...a, [q.id]: o.index }))} />
                <span lang="en"><b className="mr-1">{o.letter})</b>{o.option}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}

      {error ? <p role="alert" className="rounded-xl bg-[color:var(--danger)]/10 p-3 text-sm font-semibold text-[color:var(--danger)]">{error}</p> : null}
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={finish} disabled={pending || answered === 0} className="primary-button">
          {pending ? L("Değerlendiriliyor…", "Marking…") : L("Testi bitir ve sonucumu gör", "Finish and see my result")}
        </button>
        {answered < questions.length ? <span className="text-xs text-[color:var(--muted)]">{L("Boş bıraktığın sorular yanlış sayılır.", "Questions you leave blank count as wrong.")}</span> : null}
      </div>
    </div>
  );
}

function ResultView({ result, signedIn, onRetake }: { result: PublicResult; signedIn: boolean; onRetake: () => void }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const percent = result.total ? Math.round((result.correct / result.total) * 100) : 0;
  const weak = result.breakdown.filter((b) => b.total > 0 && b.correct / b.total < 0.6);
  return (
    <div className="space-y-5">
      <section className="dashboard-panel" aria-labelledby="result-title">
        <p className="eyebrow">{result.testName}</p>
        <h2 id="result-title" className="text-2xl font-black">{L("Sonucun hazır", "Your result is ready")}</h2>
        <div className="mt-4 flex flex-wrap items-end gap-6">
          {result.cefr ? (
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-[color:var(--muted)]">{L("Tahmini CEFR seviyen", "Your estimated CEFR level")}</p>
              <p className="text-5xl font-black text-[color:var(--accent-strong)]">{result.cefr}</p>
            </div>
          ) : null}
          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-[color:var(--muted)]">{L("Doğru cevap", "Correct answers")}</p>
            <p className="text-3xl font-black">{result.correct} / {result.total} <span className="text-lg text-[color:var(--muted)]">(%{percent})</span></p>
          </div>
        </div>
        {result.breakdown.length ? (
          <ul className="mt-5 grid gap-2 sm:grid-cols-2">
            {result.breakdown.map((b) => {
              const p = b.total ? Math.round((b.correct / b.total) * 100) : 0;
              return (
                <li key={b.name} className="rounded-xl border border-[color:var(--border)] p-3">
                  <div className="flex items-center justify-between gap-2 text-sm"><span className="font-bold">{b.name}</span><span className="text-[color:var(--muted)]">{b.correct} / {b.total}</span></div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[color:var(--border)]"><div className="h-full rounded-full bg-[color:var(--accent)]" style={{ width: `${p}%` }} /></div>
                </li>
              );
            })}
          </ul>
        ) : null}
        {weak.length ? <p className="mt-4 text-sm text-[color:var(--muted)]">{L("Önce çalışman gerekenler: ", "Work on these first: ")}<b className="text-[color:var(--foreground)]">{weak.slice(0, 4).map((w) => w.name).join(", ")}</b></p> : null}
        <p className="mt-4 text-xs leading-5 text-[color:var(--muted)]">{L("Bu kısa test bir tahmindir; resmî bir sertifika değildir ve konuşma ile yazmayı ölçmez.", "This short test is an estimate, not an official certificate, and it doesn't measure speaking or writing.")}</p>
      </section>

      <EmailForm resultId={result.id} />

      <div className="flex flex-wrap gap-3">
        <Link href={signedIn ? "/dashboard" : "/register"} className="primary-button">{signedIn ? L("Panelime git", "Go to my dashboard") : L("Ücretsiz hesap aç, çalışma planını al", "Create a free account and get a study plan")} <ArrowRight size={16} aria-hidden="true" /></Link>
        <button type="button" onClick={onRetake} className="secondary-button"><RotateCcw size={16} aria-hidden="true" /> {L("Tekrar çöz", "Take it again")}</button>
        <Link href="/seviye-testi" className="ghost-button">{L("Diğer seviye testleri", "Other level tests")}</Link>
      </div>
    </div>
  );
}

function EmailForm({ resultId }: { resultId: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();
  if (status?.ok) {
    return (
      <section className="dashboard-panel flex items-start gap-3" role="status">
        <CheckCircle2 className="mt-0.5 shrink-0 text-[color:var(--accent-strong)]" aria-hidden="true" />
        <p className="text-sm font-semibold">{status.message}</p>
      </section>
    );
  }
  return (
    <section className="dashboard-panel" aria-labelledby="email-result-title">
      <h3 id="email-result-title" className="flex items-center gap-2 text-lg font-extrabold"><Mail size={18} aria-hidden="true" /> {L("Sonucu e-postama gönder", "Email me my result")}</h3>
      <p className="mt-1 text-sm text-[color:var(--muted)]">{L("Sonucun ve konu dökümün e-postana gelsin; sonra bakmak için sakla.", "Get your result and topic breakdown by email to keep for later.")}</p>
      <form
        className="mt-3 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          start(async () => setStatus(await emailLevelResultAction(resultId, email, consent)));
        }}
      >
        <div className="flex flex-wrap gap-2">
          <label htmlFor="level-email" className="sr-only">{L("E-posta adresin", "Your email address")}</label>
          <input id="level-email" type="email" required autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={L("ornek@eposta.com", "you@example.com")} className="auth-input min-w-0 flex-1" />
          <button type="submit" disabled={pending} className="primary-button">{pending ? L("Gönderiliyor…", "Sending…") : L("Gönder", "Send")}</button>
        </div>
        <label className="flex items-start gap-2 text-xs leading-5 text-[color:var(--muted)]">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-4 shrink-0" />
          {L("Netfener’den sınav ipuçları, ücretsiz kaynaklar ve kampanya haberleri almak istiyorum. (İsteğe bağlı)", "I’d like exam tips, free resources and offers from Netfener. (Optional)")}
        </label>
        <p className="text-xs leading-5 text-[color:var(--muted)]">
          {L("E-posta adresin sonucunla birlikte saklanır. Ayrıntılar: ", "Your email address is stored with your result. Details: ")}
          <Link href="/legal/aydinlatma-metni" className="underline">{L("aydınlatma metni", "privacy notice")}</Link>.
        </p>
        {status && !status.ok ? <p role="alert" className="text-sm font-semibold text-[color:var(--danger)]">{status.message}</p> : null}
      </form>
    </section>
  );
}
