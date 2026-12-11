import type { Metadata } from "next";
import Link from "next/link";
import { Shield, TrendingDown, TrendingUp } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { listCambridgeResults } from "@/server/services/cambridge-results.service";
import { buildCambridgeReport, type PaperReport } from "@/lib/cambridge-report";
import { CAMBRIDGE_TESTS, cambridgeTestHref, levelMeta } from "@/content/cambridge-tests/registry";
import { TrendChart } from "@/components/cambridge/TrendChart";
import type { CambridgeLevel } from "@/content/cambridge-tests/types";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Cambridge Raporlarım", "My Cambridge Reports") };
}

const day = (d: Date, locale: "tr" | "en" = "tr") => d.toLocaleDateString(locale === "en" ? "en-GB" : "tr-TR", { day: "numeric", month: "short", timeZone: "Europe/Istanbul" });
const dayLong = (d: Date, locale: "tr" | "en" = "tr") => d.toLocaleDateString(locale === "en" ? "en-GB" : "tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul" });

function Shields({ n, colour, size = 22 }: { n: number; colour: string; size?: number }) {
  return (
    <span className="inline-flex gap-0.5" role="img" aria-label={`5 kalkandan ${n}`}>
      {Array.from({ length: 5 }, (_, k) => (
        <Shield key={k} size={size} aria-hidden="true" fill={k < n ? colour : "none"} color={colour} />
      ))}
    </span>
  );
}

async function Change({ paper }: { paper: PaperReport }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  if (paper.attempts.length < 2) return <span className="text-xs font-semibold text-[color:var(--muted)]">{L("İlk deneme", "First attempt")}</span>;
  const unit = paper.measure === "shields" ? L("kalkan", "shields") : L("puan", "points");
  if (paper.change === 0) return <span className="text-xs font-semibold text-[color:var(--muted)]">{L("İlk denemeyle aynı", "Same as first attempt")}</span>;
  const up = paper.change > 0;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-bold ${up ? "text-[color:var(--success)]" : "text-[color:var(--danger)]"}`}>
      {up ? <TrendingUp size={14} aria-hidden="true" /> : <TrendingDown size={14} aria-hidden="true" />}
      {L("İlk denemeden bu yana", "Since first attempt")} {up ? "+" : ""}{paper.change} {unit}
    </span>
  );
}

async function PaperCard({ paper, colour }: { paper: PaperReport; colour: string }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const young = paper.measure === "shields";
  const unit = young ? L("kalkan", "shields") : L("puan", "points");
  const weakest = paper.parts.length > 1 && paper.parts[0].pct < 100 ? paper.parts[0].title : null;
  return (
    <article className="dashboard-panel flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-black text-[color:var(--foreground)]" lang="en">{paper.paperName}</h3>
          <p className="text-xs font-semibold text-[color:var(--muted)]">{paper.attempts.length} {L("deneme", "attempts")} · {L("son", "latest")}: Test {paper.latest.testNo}, {dayLong(paper.latest.date, locale)}</p>
        </div>
        <Change paper={paper} />
      </div>

      <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-[color:var(--muted)]">{L("Son sonuç", "Latest result")}</p>
          {young ? (
            <Shields n={paper.latest.value} colour={colour} />
          ) : (
            <p className="text-3xl font-black text-[color:var(--foreground)]">{paper.latest.value} <span className="text-sm font-bold text-[color:var(--muted)]">{paper.latest.grade}</span></p>
          )}
          <p className="text-xs text-[color:var(--muted)]">{paper.latest.correct} / {paper.latest.total} {L("doğru", "correct")}</p>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-[color:var(--muted)]">En iyi</p>
          {young ? <Shields n={paper.best.value} colour={colour} size={16} /> : <p className="text-lg font-black text-[color:var(--foreground)]">{paper.best.value}</p>}
          <p className="text-xs text-[color:var(--muted)]">Test {paper.best.testNo}</p>
        </div>
      </div>

      {paper.attempts.length > 1 ? (
        <TrendChart
          title={L(`${paper.paperName} gelişimi`, `${paper.paperName} progress`)}
          unit={unit}
          min={paper.min}
          max={paper.max}
          step={young ? 1 : 10}
          data={paper.attempts.map((a) => ({ id: a.id, label: day(a.date, locale), value: a.value, detail: `Test ${a.testNo}: ${a.value} ${unit} · ${a.correct}/${a.total} ${L("doğru", "correct")}` }))}
        />
      ) : (
        <p className="rounded-2xl bg-[color:var(--brand-soft,var(--surface))] px-4 py-3 text-sm text-[color:var(--muted)]">{L("Bu bölümden bir test daha çöz; gelişim grafiğin burada görünsün.", "Take one more test from this paper to see your progress chart here.")}</p>
      )}

      {paper.parts.length ? (
        <div>
          <p className="text-sm font-extrabold text-[color:var(--foreground)]">{L("Bölümlere göre", "By part")} <span className="font-semibold text-[color:var(--muted)]">{L("(son 3 deneme)", "(last 3 attempts)")}</span></p>
          <ul className="mt-2 space-y-2">
            {[...paper.parts].sort((a, b) => a.title.localeCompare(b.title, "en", { numeric: true })).map((part) => (
              <li key={part.title} className="grid grid-cols-[4.5rem_1fr_3rem] items-center gap-2 text-sm">
                <span className="font-semibold text-[color:var(--foreground)]" lang="en">{part.title}</span>
                <span className="h-2.5 overflow-hidden rounded-full bg-[color:var(--border)]" aria-hidden="true">
                  <span className="block h-full rounded-full bg-[color:var(--accent)]" style={{ width: `${Math.max(part.pct, 2)}%` }} />
                </span>
                <span className="text-right font-bold text-[color:var(--foreground)]">%{part.pct}</span>
              </li>
            ))}
          </ul>
          {weakest ? <p className="mt-2 text-xs font-bold text-[color:var(--foreground)]">{L("Önce çalış", "Work on first")}: <span lang="en">{weakest}</span> (%{paper.parts[0].pct})</p> : null}
        </div>
      ) : null}
    </article>
  );
}

export default async function CambridgeReportsPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  const rows = await listCambridgeResults(user.id);
  const levels = buildCambridgeReport(rows);
  const history = [...rows].reverse();

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <header>
        <p className="eyebrow">{L("Cambridge Raporlarım", "My Cambridge Reports")}</p>
        <h1 className="page-title">{L("Cambridge sonuçların ve gelişimin", "Your Cambridge results and progress")}</h1>
        <p className="page-copy">
          {locale === "en" ? <>Starters, Movers and Flyers papers are scored in <strong>shields</strong> (out of 5), as in the real exam; for Key and Preliminary an estimated Cambridge English Scale score is shown. Every paper you finish is saved here.</> : <>Starters, Movers ve Flyers kâğıtları gerçek sınavdaki gibi <strong>kalkanla</strong> (5 üzerinden) puanlanır; Key ve Preliminary için Cambridge English Scale tahmini gösterilir. Her bitirdiğin kâğıt buraya kaydedilir.</>}
        </p>
      </header>

      {levels.length ? (
        levels.map((lv) => (
          <section key={lv.level} aria-labelledby={`seviye-${lv.level}`} className="space-y-4">
            <h2 id={`seviye-${lv.level}`} className="flex items-center gap-2 text-xl font-black text-[color:var(--foreground)]">
              <span aria-hidden="true">{levelMeta(lv.level).e}</span> <span lang="en">{lv.name}</span>
            </h2>
            <div className="grid gap-5 lg:grid-cols-2">
              {lv.papers.map((paper) => <PaperCard key={paper.paperId} paper={paper} colour={lv.colour} />)}
            </div>
          </section>
        ))
      ) : (
        <section className="dashboard-panel space-y-3">
          <p className="page-copy">{L("Henüz kayıtlı bir Cambridge sonucun yok. Bir testi bitirdiğinde kalkanların ve gelişim grafiğin burada görünür.", "You have no saved Cambridge results yet. When you finish a test, your shields and progress chart appear here.")}</p>
          <Link href="/esol" className="primary-button">Cambridge testlerine git</Link>
        </section>
      )}

      {history.length ? (
        <section aria-labelledby="gecmis" className="dashboard-panel overflow-x-auto">
          <h2 id="gecmis" className="text-lg font-extrabold text-[color:var(--foreground)]">{L("Tüm sonuçlar", "All results")}</h2>
          <table className="dashboard-table mt-3">
            <thead>
              <tr><th>{L("Tarih", "Date")}</th><th>{L("Seviye", "Level")}</th><th>Test</th><th>{L("Kâğıt", "Paper")}</th><th>{L("Doğru", "Correct")}</th><th>{L("Sonuç", "Result")}</th></tr>
            </thead>
            <tbody>
              {history.map((r) => {
                const test = CAMBRIDGE_TESTS.find((t) => t.id === r.testId);
                const paper = test?.papers.find((p) => p.id === r.paperId);
                return (
                  <tr key={r.id}>
                    <td className="whitespace-nowrap">{dayLong(r.createdAt, locale)}</td>
                    <td lang="en">{levelMeta(r.level as CambridgeLevel).name}</td>
                    <td>{test ? <Link href={cambridgeTestHref(test.id, test.papers.length > 1 ? r.paperId : undefined)} className="font-bold underline">Test {test.no}</Link> : r.testId}</td>
                    <td lang="en">{paper?.name ?? r.paperId}</td>
                    <td>{r.correct} / {r.total}</td>
                    <td className="whitespace-nowrap">{r.shields !== null ? `${r.shields} / 5 kalkan` : `${r.scaleScore} · ${r.grade}`}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      ) : null}
    </div>
  );
}
