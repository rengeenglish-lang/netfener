import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, CheckCircle2, Package, XCircle } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { listRecentMistakes, MISTAKE_WINDOW_DAYS } from "@/server/services/mistakes.service";
import { mistakeExplainConfigured } from "@/server/services/mistake-explain.service";
import { MistakeExplainer } from "@/components/diagnostics/MistakeExplainer";
import { optionIndex } from "@/lib/mistake-explain";
import { displayLetter, relabelExplanation } from "@/lib/diagnostics/option-order";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Hatalarım", "My Mistakes") };
}
// "Neden yanlış yaptım?" generates an explanation inside a server action on this page.
export const maxDuration = 60;

function optionLabel(questionId: string, options: string[], raw: string | null, en = false) {
  if (raw === null || raw === "") return en ? "(Blank)" : "(Boş)";
  const index = Number(raw);
  if (Number.isInteger(index) && options[index] !== undefined) return `${displayLetter(questionId, options.length, index)}) ${options[index]}`;
  return raw;
}

export default async function MistakesPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  const mistakes = await listRecentMistakes(user.id);
  const canExplain = mistakeExplainConfigured();

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <p className="eyebrow">{locale === "en" ? `Last ${MISTAKE_WINDOW_DAYS} days` : `Son ${MISTAKE_WINDOW_DAYS} gün`}</p>
      <h1 className="page-title">{L("Hatalarım", "My mistakes")}</h1>
      <p className="page-copy">
        {L("Son bir ay içinde yanlış cevapladığın sorular; her birinin açıklaması, ilgili kaynaklar ve konu anlatımı bağlantısıyla. Aynı soruyu daha sonra doğru çözdüğünde listeden kalkar.", "Questions you got wrong in the last month, each with an explanation, related resources and a topic lesson link. A question leaves the list once you later answer it correctly.")}
      </p>

      {mistakes.length === 0 ? (
        <div className="learning-empty mt-6">
          <CheckCircle2 size={32} className="mx-auto mb-4 text-emerald-600" aria-hidden="true" />
          <p className="font-bold">{L("Son 30 günde açık bir hatan yok.", "No open mistakes in the last 30 days.")}</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-[color:var(--muted)]">{L("Seviye tespit, deneme veya pratik sorularda yanlış yaptığın sorular burada toplanır.", "Questions you get wrong in placement tests, mocks or practice collect here.")}</p>
          <Link href="/dashboard/practice" className="primary-button mt-5">{L("Pratik yap", "Practise")}</Link>
        </div>
      ) : (
        <ol className="mt-6 space-y-5">
          {mistakes.map((m, i) => (
            <li key={m.id} className="dashboard-panel">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[color:var(--muted)]">
                <span>
                  {i + 1}. {m.examName} · {m.topicName}
                </span>
                <span>
                  {m.sourceLabel} · {m.answeredAt.toLocaleDateString(intlLocale(locale), { timeZone: "Europe/Istanbul" })}
                </span>
              </div>
              {m.passageText ? (
                <details className="mt-3 rounded-xl bg-slate-50 p-3 text-sm">
                  <summary className="cursor-pointer font-bold">{L("Okuma metnini göster", "Show the reading passage")}</summary>
                  <p className="mt-2 whitespace-pre-wrap leading-6">{m.passageText}</p>
                </details>
              ) : null}
              <p className="mt-3 whitespace-pre-wrap font-semibold leading-7">{m.prompt}</p>

              <div className="mt-4 grid gap-2 text-sm">
                <p className="flex gap-2 rounded-xl bg-rose-50 p-3 text-rose-900">
                  <XCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
                  <span><strong>{L("Senin cevabın", "Your answer")}:</strong> {optionLabel(m.questionId, m.options, m.studentAnswer, locale === "en")}</span>
                </p>
                {m.correctAnswer !== null ? (
                  <p className="flex gap-2 rounded-xl bg-emerald-50 p-3 text-emerald-900">
                    <CheckCircle2 size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <span><strong>{L("Doğru cevap", "Correct answer")}:</strong> {optionLabel(m.questionId, m.options, m.correctAnswer, locale === "en")}</span>
                  </p>
                ) : null}
              </div>

              <div className="mt-4 rounded-xl border border-[color:var(--border)] p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-[color:var(--muted)]">{L("Açıklama", "Explanation")}</p>
                <p className="mt-1 whitespace-pre-wrap text-sm leading-6">{m.explanation ? relabelExplanation(m.questionId, m.options.length, m.explanation) : L("Bu soru için açıklama yakında eklenecek.", "An explanation for this question is coming soon.")}</p>
              </div>

              {canExplain && optionIndex(m.studentAnswer, m.options.length) !== null && optionIndex(m.correctAnswer, m.options.length) !== null ? (
                <MistakeExplainer responseId={m.id} />
              ) : null}

              <div className="mt-4 flex flex-wrap gap-2">
                {m.konu ? (
                  <Link href={m.konu.href} className="primary-button text-xs">
                    <BookOpen size={16} aria-hidden="true" /> {L("Konu anlatımı", "Topic lesson")}: {m.konu.label}
                  </Link>
                ) : null}
                {m.materials.map((p) => (
                  <Link key={p.id} href={`/packages/${p.slug}`} className="secondary-button text-xs">
                    <Package size={16} aria-hidden="true" /> {p.title}
                  </Link>
                ))}
                <Link href="/kaynaklar/e-kitaplar" className="ghost-button text-xs">Ek materyaller</Link>
              </div>
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
