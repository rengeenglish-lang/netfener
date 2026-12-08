import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireStaff } from "@/server/auth/context";
import { listManagedMocks } from "@/server/services/ap.service";
import { ApPracticeNotice } from "@/components/ap/ApNotice";
import { MOCK_STATUS_LABEL as STATUS_LABEL } from "@/lib/ap";

export const metadata: Metadata = { title: "AP Mocks" };

export default async function AdminApMocksPage() {
  const user = await requireStaff();
  const mocks = await listManagedMocks(user);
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
            <Link href="/admin/ap/degerlendirme" className="ghost-button">Marking queue</Link>
            <Link href="/admin/ap/yeni" className="primary-button inline-flex items-center gap-1.5"><Plus size={16} aria-hidden="true" /> New mock</Link>
          </div>
        </div>
      </section>
      {admin && review.length ? <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">{review.length} mock(s) awaiting approval.</p> : null}
      <section className="dashboard-panel overflow-x-auto">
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
