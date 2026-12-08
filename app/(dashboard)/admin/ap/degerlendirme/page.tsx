import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/server/auth/context";
import { listManagedMocks, markingQueue } from "@/server/services/ap.service";

export const metadata: Metadata = { title: "AP marking queue" };

const day = (v?: string, end = false) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(`${v}T${end ? "23:59:59" : "00:00:00"}+03:00`) : undefined);

/** Submitted attempts on the teacher's own mocks, oldest first; filter by mock and date. */
export default async function ApMarkingQueuePage({ searchParams }: { searchParams: Promise<{ mock?: string; from?: string; to?: string }> }) {
  const user = await requireStaff();
  const filter = await searchParams;
  const [mocks, queue] = await Promise.all([listManagedMocks(user), markingQueue(user, { mockId: filter.mock || undefined, from: day(filter.from), to: day(filter.to, true) })]);
  return (
    <main lang="en" className="space-y-6">
      <Link href="/admin/ap" className="text-sm font-bold underline">← AP mocks</Link>
      <section className="dashboard-panel">
        <h1 className="page-title">Marking queue</h1>
        <p className="page-copy mt-1">Submitted attempts. The <b>Mark</b> button on the mock&rsquo;s page marks all multiple-choice answers at once; mark written answers here one by one.</p>
        <form className="mt-4 flex flex-wrap items-end gap-3 text-sm">
          <label className="font-bold">Mock
            <select name="mock" defaultValue={filter.mock ?? ""} className="mt-1 block rounded-lg border px-2 py-2 font-normal">
              <option value="">All</option>
              {mocks.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
            </select>
          </label>
          <label className="font-bold">From<input type="date" name="from" defaultValue={filter.from} className="mt-1 block rounded-lg border px-2 py-1.5 font-normal" /></label>
          <label className="font-bold">To<input type="date" name="to" defaultValue={filter.to} className="mt-1 block rounded-lg border px-2 py-1.5 font-normal" /></label>
          <button type="submit" className="ghost-button">Filter</button>
        </form>
      </section>
      <section className="dashboard-panel overflow-x-auto">
        {queue.length ? (
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="text-xs text-[color:var(--muted)]"><tr><th className="py-2">Student</th><th>Mock</th><th>Submitted</th><th>Questions to mark</th><th>Tab switches</th><th /></tr></thead>
            <tbody>
              {queue.map((a) => (
                <tr key={a.id} className="border-t border-[color:var(--border)]">
                  <td className="py-2.5 font-bold">{a.studentName}</td>
                  <td>{a.mockTitle}</td>
                  <td>{a.submittedAt?.toLocaleString("en-GB", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" })}</td>
                  <td>{a.toMark}</td>
                  <td>{a.tabSwitches}</td>
                  <td className="text-right"><Link href={`/admin/ap/degerlendirme/${a.id}`} className="font-bold underline">Mark</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm text-[color:var(--muted)]">No attempts are waiting to be marked.</p>
        )}
      </section>
    </main>
  );
}
