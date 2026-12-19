import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireStaff } from "@/server/auth/context";
import { listManagedMocks, teacherReport } from "@/server/services/ap.service";
import { removeApExamAction } from "@/app/actions/ap";
import { ApPracticeNotice } from "@/components/ap/ApNotice";
import { MOCK_STATUS_LABEL as STATUS_LABEL } from "@/lib/ap";
import { ApTour } from "@/components/ap/ApTour";
import { teacherTour } from "@/lib/ap-tour";
import { getLocale } from "@/lib/i18n-server";
import { tourAutoStart } from "@/server/services/ap-tour.service";

export const metadata: Metadata = { title: "AP Mocks" };

export default async function AdminApMocksPage() {
  const user = await requireStaff();
  const [mocks, report, autoTour] = await Promise.all([listManagedMocks(user), teacherReport(user), tourAutoStart(user.id).catch(() => false)]);
  const admin = user.role !== "TEACHER";
  const review = mocks.filter((m) => m.status === "REVIEW");
  return (
    <main lang="en" className="space-y-6">
      <section className="dashboard-panel">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="page-title">AP mocks</h1>
            <p className="page-copy mt-1">{admin ? "Mocks from all teachers. Review the ones awaiting approval and publish them." : "Mocks you have written. When one is ready, send it for approval; students see it once an admin publishes it."}</p>
            <ApPracticeNotice className="mt-2" />
          </div>
          <div className="flex flex-wrap gap-2">
            <ApTour steps={teacherTour(await getLocale())} autoStart={autoTour} />
            <Link href="/yardim#ap-ogretmen" data-tour="t-guide" className="ghost-button">Teacher guide</Link>
            <span data-tour="t-marking" className="inline-flex flex-wrap gap-2">
              <Link href="/admin/ap/degerlendirme" className="ghost-button">Marking queue</Link>
              <Link href="/admin/ap/sonuclar" className="ghost-button">Results</Link>
            </span>
            <Link href="/admin/ap/ogrenciler" data-tour="t-students" className="ghost-button">Add students</Link>
            <Link href="/admin/ap/yeni" data-tour="t-new" className="primary-button inline-flex items-center gap-1.5"><Plus size={16} aria-hidden="true" /> New mock</Link>
          </div>
        </div>
      </section>
      <section data-tour="t-exams" className="dashboard-panel" aria-labelledby="my-exams">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="my-exams" className="text-lg font-black">My AP exams</h2>
          <Link href="/ap" className="ghost-button inline-flex items-center gap-1.5"><Plus size={16} aria-hidden="true" /> Add AP exams</Link>
        </div>
        {report.length ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-xs text-[color:var(--muted)]"><tr><th className="py-2">AP exam</th><th>Mocks (published)</th><th>Students</th><th>Waiting to mark</th><th>Marked</th><th>Average score</th><th /></tr></thead>
              <tbody>
                {report.map((r) => (
                  <tr key={r.subjectId} className="border-t border-[color:var(--border)]">
                    <td className="py-2.5 font-bold">{r.name}</td>
                    <td>{r.mocks} ({r.published})</td>
                    <td>{r.students}</td>
                    <td>{r.waiting ? <Link href="/admin/ap/degerlendirme" className="font-bold underline">{r.waiting}</Link> : 0}</td>
                    <td>{r.marked ? <Link href={`/admin/ap/sonuclar?subject=${r.subjectId}`} className="font-bold underline">{r.marked}</Link> : 0}</td>
                    <td>{r.average !== null ? <Link href={`/admin/ap/sonuclar?subject=${r.subjectId}`} className="underline">{r.average}%</Link> : "—"}</td>
                    <td className="text-right"><form action={removeApExamAction.bind(null, r.subjectId)}><button type="submit" className="text-xs font-bold text-[color:var(--muted)] underline" aria-label={`Remove ${r.name}`}>Remove</button></form></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-3 text-sm text-[color:var(--muted)]">Add the AP exams you teach from <Link href="/ap" className="font-bold underline">College Board AP Exams</Link>: you get a report for each one here, and they come first when you create a mock.</p>
        )}
      </section>
      {admin && review.length ? <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">{review.length} mock(s) awaiting approval.</p> : null}
      <section data-tour="t-mocks" className="dashboard-panel overflow-x-auto">
        {mocks.length ? (
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="text-xs text-[color:var(--muted)]"><tr><th className="py-2">Mock</th><th>Subject</th>{admin ? <th>Teacher</th> : null}<th>Status</th><th>Questions</th><th>Attempts</th></tr></thead>
            <tbody>
              {mocks.map((m) => (
                <tr key={m.id} className="border-t border-[color:var(--border)]">
                  <td className="py-2.5"><Link href={`/admin/ap/${m.id}`} className="font-bold underline">{m.title}</Link></td>
                  <td>{m.subject.name}</td>
                  {admin ? <td>{m.ownerTeacher.name}</td> : null}
                  <td>{STATUS_LABEL[m.status]}</td>
                  <td>{m._count.questions}</td>
                  <td>{m._count.attempts}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm text-[color:var(--muted)]">No mocks yet. <Link href="/admin/ap/yeni" className="font-bold underline">Create your first mock</Link>.</p>
        )}
      </section>
    </main>
  );
}
