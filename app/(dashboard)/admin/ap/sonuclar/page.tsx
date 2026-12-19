import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { requireStaff } from "@/server/auth/context";
import { apResults, listManagedMocks } from "@/server/services/ap.service";
import { apResultsQuery, resultStats } from "@/lib/ap";

export const metadata: Metadata = { title: "AP results" };

type Query = { mock?: string; subject?: string; from?: string; to?: string };

const when = (d: Date | null) => (d ? d.toLocaleString("en-GB", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" }) : "—");
const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

/** Every fully marked attempt on the teacher's own mocks, with each student's score. */
export default async function ApResultsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const user = await requireStaff();
  const query = await searchParams;
  const [mocks, rows] = await Promise.all([listManagedMocks(user), apResults(user, apResultsQuery(query))]);
  const subjects = [...new Map(mocks.map((m) => [m.subjectId, m.subject.name])).entries()].sort((a, b) => a[1].localeCompare(b[1]));
  const overall = resultStats(rows.map((r) => r.percent));
  const byMock = [...new Map(rows.map((r) => [r.mockId, r.mockTitle])).entries()].map(([id, title]) => ({ id, title, ...resultStats(rows.filter((r) => r.mockId === id).map((r) => r.percent)) }));
  const csv = `/api/admin/ap-sonuclar?${new URLSearchParams(Object.entries(query).filter(([, v]) => typeof v === "string" && v) as [string, string][])}`;
  return (
    <main lang="en" className="space-y-6">
      <Link href="/admin/ap" className="text-sm font-bold underline">← AP mocks</Link>
      <section className="dashboard-panel">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="page-title">Results</h1>
            <p className="page-copy mt-1">Every fully marked attempt on your mocks, newest first. Attempts still waiting for marks are in the <Link href="/admin/ap/degerlendirme" className="font-bold underline">marking queue</Link>.</p>
          </div>
          {rows.length ? <a href={csv} className="ghost-button inline-flex items-center gap-1.5"><Download size={16} aria-hidden="true" /> Download CSV</a> : null}
        </div>
        <form className="mt-4 flex flex-wrap items-end gap-3 text-sm">
          <label className="font-bold">Subject
            <select name="subject" defaultValue={query.subject ?? ""} className="mt-1 block rounded-lg border px-2 py-2 font-normal">
              <option value="">All</option>
              {subjects.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>
          <label className="font-bold">Mock
            <select name="mock" defaultValue={query.mock ?? ""} className="mt-1 block rounded-lg border px-2 py-2 font-normal">
              <option value="">All</option>
              {mocks.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
            </select>
          </label>
          <label className="font-bold">Submitted from<input type="date" name="from" defaultValue={query.from} className="mt-1 block rounded-lg border px-2 py-1.5 font-normal" /></label>
          <label className="font-bold">To<input type="date" name="to" defaultValue={query.to} className="mt-1 block rounded-lg border px-2 py-1.5 font-normal" /></label>
          <button type="submit" className="ghost-button">Filter</button>
          {Object.values(query).some(Boolean) ? <Link href="/admin/ap/sonuclar" className="py-2 font-bold underline">Clear</Link> : null}
        </form>
      </section>

      {rows.length ? (
        <>
          <section className="grid gap-3 sm:grid-cols-4" aria-label="Summary">
            {[["Marked attempts", String(overall.count)], ["Average", `${overall.average}%`], ["Highest", `${overall.high}%`], ["Lowest", `${overall.low}%`]].map(([label, value]) => (
              <div key={label} className="dashboard-panel"><p className="text-xs font-bold text-[color:var(--muted)]">{label}</p><p className="mt-1 text-2xl font-black">{value}</p></div>
            ))}
          </section>

          {byMock.length > 1 ? (
            <section className="dashboard-panel overflow-x-auto">
              <h2 className="text-lg font-black">By mock</h2>
              <table className="mt-3 w-full min-w-[480px] text-left text-sm">
                <thead className="text-xs text-[color:var(--muted)]"><tr><th className="py-2">Mock</th><th>Attempts</th><th>Average</th><th>Highest</th><th>Lowest</th></tr></thead>
                <tbody>
                  {byMock.map((m) => (
                    <tr key={m.id} className="border-t border-[color:var(--border)]">
                      <td className="py-2.5"><Link href={`/admin/ap/sonuclar?${new URLSearchParams({ ...(query.subject ? { subject: query.subject } : {}), mock: m.id })}`} className="font-bold underline">{m.title}</Link></td>
                      <td>{m.count}</td><td>{m.average}%</td><td>{m.high}%</td><td>{m.low}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          ) : null}

          <section className="dashboard-panel overflow-x-auto">
            <h2 className="text-lg font-black">Students</h2>
            <table className="mt-3 w-full min-w-[720px] text-left text-sm">
              <thead className="text-xs text-[color:var(--muted)]"><tr><th className="py-2">Student</th><th>Mock</th><th>Subject</th><th>Submitted</th><th>Score</th><th>%</th><th /></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t border-[color:var(--border)]">
                    <td className="py-2.5 font-bold">{r.studentName}</td>
                    <td>{r.mockTitle}</td>
                    <td>{r.subjectName}</td>
                    <td>{when(r.submittedAt)}</td>
                    <td>{fmt(r.score)} / {fmt(r.maxScore)}</td>
                    <td className="font-bold">{r.percent ?? "—"}{r.percent === null ? "" : "%"}</td>
                    <td className="text-right"><Link href={`/admin/ap/degerlendirme/${r.id}`} className="font-bold underline">View answers</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      ) : (
        <section className="dashboard-panel"><p className="text-sm text-[color:var(--muted)]">{Object.values(query).some(Boolean) ? "No marked attempts match these filters." : "No attempts have been fully marked yet. Once every question in an attempt has a mark, it appears here."}</p></section>
      )}
    </main>
  );
}
