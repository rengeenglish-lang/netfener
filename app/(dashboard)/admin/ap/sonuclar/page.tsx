import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { apViewer, requireApStaff } from "@/server/auth/context";
import { apResults, listManagedMocks } from "@/server/services/ap.service";
import { apResultsQuery, resultStats } from "@/lib/ap";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "AP sonuçları", "AP results") };
}

type Query = { mock?: string; subject?: string; from?: string; to?: string };

const whenIn = (locale: "tr" | "en") => (d: Date | null) => (d ? d.toLocaleString(locale === "tr" ? "tr-TR" : "en-GB", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" }) : "—");
const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

/** Every fully marked attempt on the teacher's own mocks, with each student's score. */
export default async function ApResultsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await apViewer(await requireApStaff());
  const query = await searchParams;
  const when = whenIn(locale);
  const [mocks, rows] = await Promise.all([listManagedMocks(user), apResults(user, apResultsQuery(query))]);
  const subjects = [...new Map(mocks.map((m) => [m.subjectId, m.subject.name])).entries()].sort((a, b) => a[1].localeCompare(b[1]));
  const overall = resultStats(rows.map((r) => r.percent));
  const byMock = [...new Map(rows.map((r) => [r.mockId, r.mockTitle])).entries()].map(([id, title]) => ({ id, title, ...resultStats(rows.filter((r) => r.mockId === id).map((r) => r.percent)) }));
  const csv = `/api/admin/ap-sonuclar?${new URLSearchParams(Object.entries(query).filter(([, v]) => typeof v === "string" && v) as [string, string][])}`;
  return (
    <main lang={locale} className="space-y-6">
      <Link href="/admin/ap" className="text-sm font-bold underline">{L("← AP denemeleri", "← AP mocks")}</Link>
      <section className="dashboard-panel">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="page-title">{L("Sonuçlar", "Results")}</h1>
            <p className="page-copy mt-1">{L("Denemelerinizde tamamen değerlendirilmiş her çözüm, en yeni önce. Hâlâ puan bekleyenler", "Every fully marked attempt on your mocks, newest first. Attempts still waiting for marks are in the")} <Link href="/admin/ap/degerlendirme" className="font-bold underline">{L("değerlendirme sırasında", "marking queue")}</Link>.</p>
          </div>
          {rows.length ? <a href={csv} className="ghost-button inline-flex items-center gap-1.5"><Download size={16} aria-hidden="true" /> {L("CSV indir", "Download CSV")}</a> : null}
        </div>
        <form className="mt-4 flex flex-wrap items-end gap-3 text-sm">
          <label className="font-bold">{L("Ders", "Subject")}
            <select name="subject" defaultValue={query.subject ?? ""} className="mt-1 block rounded-lg border px-2 py-2 font-normal">
              <option value="">{L("Tümü", "All")}</option>
              {subjects.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>
          <label className="font-bold">{L("Deneme", "Mock")}
            <select name="mock" defaultValue={query.mock ?? ""} className="mt-1 block rounded-lg border px-2 py-2 font-normal">
              <option value="">{L("Tümü", "All")}</option>
              {mocks.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
            </select>
          </label>
          <label className="font-bold">{L("Gönderilme başlangıcı", "Submitted from")}<input type="date" name="from" defaultValue={query.from} className="mt-1 block rounded-lg border px-2 py-1.5 font-normal" /></label>
          <label className="font-bold">{L("Bitiş", "To")}<input type="date" name="to" defaultValue={query.to} className="mt-1 block rounded-lg border px-2 py-1.5 font-normal" /></label>
          <button type="submit" className="ghost-button">{L("Filtrele", "Filter")}</button>
          {Object.values(query).some(Boolean) ? <Link href="/admin/ap/sonuclar" className="py-2 font-bold underline">{L("Temizle", "Clear")}</Link> : null}
        </form>
      </section>

      {rows.length ? (
        <>
          <section className="grid gap-3 sm:grid-cols-4" aria-label={L("Özet", "Summary")}>
            {[[L("Değerlendirilen çözüm", "Marked attempts"), String(overall.count)], [L("Ortalama", "Average"), `${overall.average}%`], [L("En yüksek", "Highest"), `${overall.high}%`], [L("En düşük", "Lowest"), `${overall.low}%`]].map(([label, value]) => (
              <div key={label} className="dashboard-panel"><p className="text-xs font-bold text-[color:var(--muted)]">{label}</p><p className="mt-1 text-2xl font-black">{value}</p></div>
            ))}
          </section>

          {byMock.length > 1 ? (
            <section className="dashboard-panel overflow-x-auto">
              <h2 className="text-lg font-black">{L("Denemeye göre", "By mock")}</h2>
              <table className="mt-3 w-full min-w-[480px] text-left text-sm">
                <thead className="text-xs text-[color:var(--muted)]"><tr><th className="py-2">{L("Deneme", "Mock")}</th><th>{L("Çözümler", "Attempts")}</th><th>{L("Ortalama", "Average")}</th><th>{L("En yüksek", "Highest")}</th><th>{L("En düşük", "Lowest")}</th></tr></thead>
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
            <h2 className="text-lg font-black">{L("Öğrenciler", "Students")}</h2>
            <table className="mt-3 w-full min-w-[720px] text-left text-sm">
              <thead className="text-xs text-[color:var(--muted)]"><tr><th className="py-2">{L("Öğrenci", "Student")}</th><th>{L("Deneme", "Mock")}</th><th>{L("Ders", "Subject")}</th><th>{L("Gönderildi", "Submitted")}</th><th>{L("Puan", "Score")}</th><th>%</th><th /></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t border-[color:var(--border)]">
                    <td className="py-2.5 font-bold">{r.studentName}</td>
                    <td>{r.mockTitle}</td>
                    <td>{r.subjectName}</td>
                    <td>{when(r.submittedAt)}</td>
                    <td>{fmt(r.score)} / {fmt(r.maxScore)}</td>
                    <td className="font-bold">{r.percent ?? "—"}{r.percent === null ? "" : "%"}</td>
                    <td className="text-right"><Link href={`/admin/ap/degerlendirme/${r.id}`} className="font-bold underline">{L("Cevapları gör", "View answers")}</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      ) : (
        <section className="dashboard-panel"><p className="text-sm text-[color:var(--muted)]">{Object.values(query).some(Boolean) ? L("Bu filtrelere uyan değerlendirilmiş çözüm yok.", "No marked attempts match these filters.") : L("Henüz tamamen değerlendirilmiş çözüm yok. Bir çözümdeki her soru puanlanınca burada görünür.", "No attempts have been fully marked yet. Once every question in an attempt has a mark, it appears here.")}</p></section>
      )}
    </main>
  );
}
