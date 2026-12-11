import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Lock } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { finishedScores, getOwnAttempt, savedAnswers, settleAttempt } from "@/server/services/online-deneme.service";
import { loadKeyedDeneme } from "@/lib/online-denemeler/paper";
import { gradeDeneme } from "@/lib/online-denemeler/grading";
import { nextDeneme } from "@/lib/online-denemeler/catalog";
import { denemeTitle, listHref, splitDenemeNo, startHref } from "@/lib/online-denemeler/tracks";
import { ReviewList, type ReviewItem } from "@/components/online-deneme/ReviewList";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Deneme Sonucu", "Mock Result") };
}

const fmt = (n: number) => n.toLocaleString("tr-TR", { maximumFractionDigits: 2 });

function duration(ms: number, en = false) {
  const m = Math.max(0, Math.round(ms / 60_000));
  const [h, mi] = en ? ["h", "min"] : ["sa", "dk"];
  return m >= 60 ? `${Math.floor(m / 60)} ${h} ${m % 60} ${mi}` : `${m} ${mi}`;
}

export default async function DenemeResultPage({ params }: { params: Promise<{ attemptId: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { attemptId } = await params;
  const user = await getAuthContext();
  if (!user) return null;
  const found = await getOwnAttempt(attemptId, user.id);
  if (!found) notFound();
  const attempt = await settleAttempt(found);
  // Answers and explanations are only shown once the sitting is closed.
  if (attempt.status === "IN_PROGRESS") redirect(`/dashboard/yds-denemeleri/oturum/${attempt.id}`);

  const split = splitDenemeNo(attempt.denemeNo);
  const [keyed, answers, allTrend] = await Promise.all([loadKeyedDeneme(attempt.denemeNo), savedAnswers(attempt.id), finishedScores(user.id, 30)]);
  if (!keyed || !split) notFound();
  // The trend compares sittings of the same exam only.
  const trend = allTrend.filter((t) => splitDenemeNo(t.denemeNo)?.track.slug === split.track.slug).slice(-6);
  const SECTIONS = keyed.sections;
  const choices = new Map(Object.entries(answers).map(([n, a]) => [Number(n), a.choice]));
  const grade = gradeDeneme(keyed.questions, choices);
  const used = (attempt.completedAt ?? attempt.deadlineAt).getTime() - attempt.startedAt.getTime();

  const sectionRows = SECTIONS.map((s) => {
    const r = grade.sections.find((x) => x.key === s.key)!;
    return { ...s, ...r, pct: Math.round((r.correct / r.total) * 100) };
  });
  const weakest = [...sectionRows].sort((a, b) => a.pct - b.pct || b.total - a.total)[0];

  const titleOf = new Map(SECTIONS.map((s) => [s.key, s.title]));
  const items: ReviewItem[] = keyed.questions.map((q) => ({
    n: q.n,
    sectionTitle: titleOf.get(q.section) ?? "",
    stem: q.section === "cloze" ? (locale === "en" ? `Blank (${q.n})` : `(${q.n}) numaralı boşluk`) : q.stem,
    sentences: q.sentences,
    passage: q.passage !== undefined ? keyed.passages[q.passage] : undefined,
    options: q.options,
    answer: q.answer,
    choice: choices.get(q.n) ?? null,
    why: q.why,
  }));

  const maxTrend = 100;
  const next = nextDeneme(attempt.denemeNo);

  return (
    <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      {attempt.timedOut ? (
        <p role="status" className="flex items-center gap-2 rounded-2xl bg-[color:var(--danger-soft)] px-5 py-3 text-sm font-semibold text-[color:var(--foreground)]">
          <Lock size={16} aria-hidden="true" /> {L(`Süre dolduğu için deneme kilitlendi. Süre bitene kadar işaretlediğin ${grade.correct + grade.wrong} cevap puanlandı.`, `The mock locked because time ran out. The ${grade.correct + grade.wrong} answers you marked before then were scored.`)}
        </p>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <section className="flex flex-col gap-3 rounded-3xl bg-[color:var(--night)] p-8 text-white">
          <p className="text-xs font-extrabold tracking-[0.22em] text-white/70">{denemeTitle(attempt.denemeNo, locale).toLocaleUpperCase(locale === "en" ? "en" : "tr")} · {L("SONUÇ", "RESULT")}</p>
          <p className="flex flex-wrap items-baseline gap-3">
            <span className="font-serif text-7xl font-semibold leading-none">{fmt(grade.score)}</span>
            <span className="text-lg text-white/80">/ 100 {L("puan", "points")}</span>
          </p>
          <p className="text-sm text-white/80">{L(`${grade.correct} doğru × 1,25 · yanlışlar puan götürmez`, `${grade.correct} correct × 1.25 · no penalty for wrong answers`)}</p>
          <div className="mt-2 flex flex-wrap gap-2 text-sm font-bold">
            <span className="rounded-xl bg-white/10 px-3.5 py-2">{grade.correct} {L("doğru", "correct")}</span>
            <span className="rounded-xl bg-white/10 px-3.5 py-2">{grade.wrong} {L("yanlış", "wrong")}</span>
            <span className="rounded-xl bg-white/10 px-3.5 py-2">{grade.blank} {L("boş", "blank")}</span>
            <span className="rounded-xl bg-white/10 px-3.5 py-2">{duration(used, locale === "en")}</span>
          </div>
        </section>

        <section className="dashboard-panel flex flex-col gap-3" aria-labelledby="trend-title">
          <h2 id="trend-title" className="text-base font-extrabold text-[color:var(--foreground)]">Son denemelerin</h2>
          {trend.length > 1 ? (
            <>
              <div className="flex h-40 items-end gap-3 pt-2">
                {trend.map((t) => {
                  const current = t.id === attempt.id;
                  return (
                    <div key={t.id} className="flex min-w-0 flex-1 flex-col items-center gap-1.5" title={`${denemeTitle(t.denemeNo, locale)}: ${fmt(t.score)} ${L("puan", "points")}`}>
                      <span className={`text-xs tabular-nums ${current ? "font-black" : "font-semibold"} text-[color:var(--foreground)]`}>{fmt(t.score)}</span>
                      <div
                        className={`w-full max-w-12 rounded-t ${current ? "bg-[color:var(--accent)]" : "bg-[color:var(--accent-soft)]"}`}
                        style={{ height: `${Math.max(4, (t.score / maxTrend) * 110)}px` }}
                      />
                      <span className={`text-[0.7rem] ${current ? "font-bold text-[color:var(--foreground)]" : "text-[color:var(--muted)]"}`}>D{splitDenemeNo(t.denemeNo)?.local ?? t.denemeNo}</span>
                    </div>
                  );
                })}
              </div>
              <p className="text-xs text-[color:var(--muted)]">{L(`Bitirdiğin son ${trend.length} deneme, eskiden yeniye.`, `Your last ${trend.length} finished mocks, oldest to newest.`)}</p>
            </>
          ) : (
            <p className="page-copy">{L("İlk denemeni bitirdin. Bir sonraki denemeden itibaren puanlarını burada karşılaştırabileceksin.", "You finished your first mock. From the next one on, you can compare your scores here.")}</p>
          )}
        </section>
      </div>

      <section className="dashboard-panel space-y-4" aria-labelledby="sections-title">
        <h2 id="sections-title" className="text-lg font-extrabold text-[color:var(--foreground)]">{L("Bölüm bölüm", "Section by section")}</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-sm">
            <thead>
              <tr className="text-left text-xs text-[color:var(--muted)]">
                <th scope="col" className="p-2">{L("Bölüm", "Section")}</th>
                <th scope="col" className="p-2">Sorular</th>
                <th scope="col" className="p-2">{L("Doğru", "Correct")}</th>
                <th scope="col" className="p-2">{L("Yanlış", "Wrong")}</th>
                <th scope="col" className="p-2">{L("Boş", "Blank")}</th>
                <th scope="col" className="w-2/5 p-2">{L("Başarı", "Score")}</th>
              </tr>
            </thead>
            <tbody>
              {sectionRows.map((s) => (
                <tr key={s.key} className="border-t border-[color:var(--border)] text-[color:var(--foreground)]">
                  <td className="p-2 font-bold">{s.title}</td>
                  <td className="p-2 tabular-nums text-[color:var(--muted)]">{s.from}–{s.to}</td>
                  <td className="p-2 tabular-nums">{s.correct}</td>
                  <td className="p-2 tabular-nums">{s.wrong}</td>
                  <td className="p-2 tabular-nums">{s.blank}</td>
                  <td className="p-2">
                    <div className="flex items-center gap-3">
                      <div className="h-2.5 flex-1 overflow-hidden rounded bg-[color:var(--brand-soft)]">
                        <div className="h-full rounded bg-[color:var(--accent)]" style={{ width: `${s.pct}%` }} />
                      </div>
                      <span className="w-11 text-right font-bold tabular-nums">%{s.pct}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {weakest && weakest.pct < 100 ? (
          <p className="text-sm text-[color:var(--muted)]">
            {L("En çok puan kaybettiğin bölüm", "Where you lost most points")}: <strong className="text-[color:var(--foreground)]">{weakest.title}</strong> (%{weakest.pct}). {L("Çözümleri okurken bu bölümden başla.", "Start with this section when reading the solutions.")}
          </p>
        ) : null}
      </section>

      <ReviewList items={items} />

      <div className="flex flex-wrap gap-3">
        {next ? (
          <Link href={startHref(next)} className="primary-button">{L("Sıradaki deneme", "Next mock")}: {denemeTitle(next, locale)}</Link>
        ) : null}
        <Link href={startHref(attempt.denemeNo)} className="secondary-button">{L("Bu denemeyi tekrar çöz", "Retake this mock")}</Link>
        <Link href={listHref(split.track)} className="ghost-button">{L("Tüm denemeler", "All mocks")}</Link>
      </div>
    </main>
  );
}
