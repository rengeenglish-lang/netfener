import type { Metadata } from "next";
import Link from "next/link";
import { Shield, TrendingDown, TrendingUp } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { listCambridgeResults } from "@/server/services/cambridge-results.service";
import { buildCambridgeReport, type PaperReport } from "@/lib/cambridge-report";
import { CAMBRIDGE_TESTS, cambridgeTestHref, levelMeta } from "@/content/cambridge-tests/registry";
import { TrendChart } from "@/components/cambridge/TrendChart";
import type { CambridgeLevel } from "@/content/cambridge-tests/types";

export const metadata: Metadata = { title: "Cambridge Raporlarım" };

const day = (d: Date) => d.toLocaleDateString("tr-TR", { day: "numeric", month: "short", timeZone: "Europe/Istanbul" });
const dayLong = (d: Date) => d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Istanbul" });

function Shields({ n, colour, size = 22 }: { n: number; colour: string; size?: number }) {
  return (
    <span className="inline-flex gap-0.5" role="img" aria-label={`5 kalkandan ${n}`}>
      {Array.from({ length: 5 }, (_, k) => (
        <Shield key={k} size={size} aria-hidden="true" fill={k < n ? colour : "none"} color={colour} />
      ))}
    </span>
  );
}

function Change({ paper }: { paper: PaperReport }) {
  if (paper.attempts.length < 2) return <span className="text-xs font-semibold text-[color:var(--muted)]">İlk deneme</span>;
  const unit = paper.measure === "shields" ? "kalkan" : "puan";
  if (paper.change === 0) return <span className="text-xs font-semibold text-[color:var(--muted)]">İlk denemeyle aynı</span>;
  const up = paper.change > 0;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-bold ${up ? "text-[color:var(--success)]" : "text-[color:var(--danger)]"}`}>
      {up ? <TrendingUp size={14} aria-hidden="true" /> : <TrendingDown size={14} aria-hidden="true" />}
      İlk denemeden bu yana {up ? "+" : ""}{paper.change} {unit}
    </span>
  );
}

function PaperCard({ paper, colour }: { paper: PaperReport; colour: string }) {
  const young = paper.measure === "shields";
  const unit = young ? "kalkan" : "puan";
  const weakest = paper.parts.length > 1 && paper.parts[0].pct < 100 ? paper.parts[0].title : null;
  return (
    <article className="dashboard-panel flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-black text-[color:var(--foreground)]" lang="en">{paper.paperName}</h3>
          <p className="text-xs font-semibold text-[color:var(--muted)]">{paper.attempts.length} deneme · son: Test {paper.latest.testNo}, {dayLong(paper.latest.date)}</p>
        </div>
        <Change paper={paper} />
      </div>

      <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-[color:var(--muted)]">Son sonuç</p>
          {young ? (
            <Shields n={paper.latest.value} colour={colour} />
          ) : (
            <p className="text-3xl font-black text-[color:var(--foreground)]">{paper.latest.value} <span className="text-sm font-bold text-[color:var(--muted)]">{paper.latest.grade}</span></p>
          )}
          <p className="text-xs text-[color:var(--muted)]">{paper.latest.correct} / {paper.latest.total} doğru</p>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-[color:var(--muted)]">En iyi</p>
          {young ? <Shields n={paper.best.value} colour={colour} size={16} /> : <p className="text-lg font-black text-[color:var(--foreground)]">{paper.best.value}</p>}
          <p className="text-xs text-[color:var(--muted)]">Test {paper.best.testNo}</p>
        </div>
      </div>

      {paper.attempts.length > 1 ? (
        <TrendChart
          title={`${paper.paperName} gelişimi`}
          unit={unit}
          min={paper.min}
          max={paper.max}
          step={young ? 1 : 10}
          data={paper.attempts.map((a) => ({ id: a.id, label: day(a.date), value: a.value, detail: `Test ${a.testNo}: ${a.value} ${unit} · ${a.correct}/${a.total} doğru` }))}
        />
      ) : (
        <p className="rounded-2xl bg-[color:var(--brand-soft,var(--surface))] px-4 py-3 text-sm text-[color:var(--muted)]">Bu bölümden bir test daha çöz; gelişim grafiğin burada görünsün.</p>
      )}

      {paper.parts.length ? (
        <div>
          <p className="text-sm font-extrabold text-[color:var(--foreground)]">Bölümlere göre <span className="font-semibold text-[color:var(--muted)]">(son 3 deneme)</span></p>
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
          {weakest ? <p className="mt-2 text-xs font-bold text-[color:var(--foreground)]">Önce çalış: <span lang="en">{weakest}</span> (%{paper.parts[0].pct})</p> : null}
        </div>
      ) : null}
    </article>
  );
}

export default async function CambridgeReportsPage() {
  const user = await getAuthContext();
  if (!user) return null;
  const rows = await listCambridgeResults(user.id);
  const levels = buildCambridgeReport(rows);
  const history = [...rows].reverse();

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-10 sm:px-6">
      <header>
        <p className="eyebrow">Cambridge Raporlarım</p>
        <h1 className="page-title">Cambridge sonuçların ve gelişimin</h1>
        <p className="page-copy">
          Starters, Movers ve Flyers kâğıtları gerçek sınavdaki gibi <strong>kalkanla</strong> (5 üzerinden) puanlanır; Key ve Preliminary için Cambridge English Scale tahmini gösterilir. Her bitirdiğin kâğıt buraya kaydedilir.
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
          <p className="page-copy">Henüz kayıtlı bir Cambridge sonucun yok. Bir testi bitirdiğinde kalkanların ve gelişim grafiğin burada görünür.</p>
          <Link href="/cambridge/testler" className="primary-button">Cambridge testlerine git</Link>
        </section>
      )}

      {history.length ? (
        <section aria-labelledby="gecmis" className="dashboard-panel overflow-x-auto">
          <h2 id="gecmis" className="text-lg font-extrabold text-[color:var(--foreground)]">Tüm sonuçlar</h2>
          <table className="dashboard-table mt-3">
            <thead>
              <tr><th>Tarih</th><th>Seviye</th><th>Test</th><th>Kâğıt</th><th>Doğru</th><th>Sonuç</th></tr>
            </thead>
            <tbody>
              {history.map((r) => {
                const test = CAMBRIDGE_TESTS.find((t) => t.id === r.testId);
                const paper = test?.papers.find((p) => p.id === r.paperId);
                return (
                  <tr key={r.id}>
                    <td className="whitespace-nowrap">{dayLong(r.createdAt)}</td>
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
