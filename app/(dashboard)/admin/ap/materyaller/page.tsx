import type { Metadata } from "next";
import { requireStaff } from "@/server/auth/context";
import { db } from "@/server/db";
import { listSubjects, materialsFor } from "@/server/services/ap.service";
import { createMaterialAction, deleteMaterialAction, setMaterialFreeAction } from "@/app/actions/ap";
import { FlashMessage } from "@/components/ap/ApNotice";

export const metadata: Metadata = { title: "AP materials" };

/** Admins add materials and set the free flag. Teachers see free materials and their own, read-only. */
export default async function AdminApMaterialsPage({ searchParams }: { searchParams: Promise<{ ok?: string; hata?: string }> }) {
  const user = await requireStaff();
  const { ok, hata } = await searchParams;
  const admin = user.role !== "TEACHER";
  const [{ items }, subjects, teachers] = await Promise.all([
    materialsFor(user),
    admin ? listSubjects() : Promise.resolve([]),
    admin ? db.user.findMany({ where: { role: "TEACHER", isActive: true }, select: { id: true, name: true }, orderBy: { name: "asc" } }) : Promise.resolve([]),
  ]);
  return (
    <main lang="en" className="space-y-6">
      <section className="dashboard-panel">
        <h1 className="page-title">AP materials</h1>
        <p className="page-copy mt-1">{admin ? "Materials marked free open for students on the free plan and for all teachers; the rest open with paid plans." : "Free materials and materials assigned to you (view only)."}</p>
      </section>
      <FlashMessage ok={ok} error={hata} />
      {admin ? (
        <details className="dashboard-panel">
          <summary className="cursor-pointer text-lg font-black">Add material</summary>
          <form action={createMaterialAction} className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-bold">Subject<select name="subjectId" className="mt-1 w-full rounded-lg border px-2 py-2 font-normal">{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
            <label className="text-sm font-bold">Title<input name="title" required className="mt-1 w-full rounded-lg border px-2 py-2 font-normal" /></label>
            <label className="text-sm font-bold sm:col-span-2">Link (https://… or /…)<input name="url" required className="mt-1 w-full rounded-lg border px-2 py-2 font-normal" /></label>
            <label className="text-sm font-bold sm:col-span-2">Description<input name="description" className="mt-1 w-full rounded-lg border px-2 py-2 font-normal" /></label>
            <label className="text-sm font-bold">Owner teacher (optional)<select name="ownerTeacherId" className="mt-1 w-full rounded-lg border px-2 py-2 font-normal"><option value="">—</option>{teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
            <label className="flex items-center gap-2 self-end text-sm font-bold"><input type="checkbox" name="isFree" /> Free</label>
            <button type="submit" className="primary-button sm:col-span-2 sm:w-fit">Add</button>
          </form>
        </details>
      ) : null}
      <section className="dashboard-panel overflow-x-auto">
        {items.length ? (
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="text-xs text-[color:var(--muted)]"><tr><th className="py-2">Material</th><th>Subject</th><th>Access</th><th /></tr></thead>
            <tbody>
              {items.map((m) => (
                <tr key={m.id} className="border-t border-[color:var(--border)]">
                  <td className="py-2.5"><a href={`/ap/materyal/${m.id}`} className="font-bold underline">{m.title}</a></td>
                  <td>{m.subjectName}</td>
                  <td>
                    {admin ? (
                      <form action={setMaterialFreeAction.bind(null, m.id, !m.isFree)}><button type="submit" className="ghost-button text-xs" aria-label={`${m.title}: ${m.isFree ? "make paid" : "make free"}`}>{m.isFree ? "Free ✓" : "Paid"}</button></form>
                    ) : m.isFree ? "Free" : "Assigned to you"}
                  </td>
                  <td className="text-right">{admin ? <form action={deleteMaterialAction.bind(null, m.id)}><button type="submit" className="text-xs font-bold text-red-700 underline">Delete</button></form> : null}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm text-[color:var(--muted)]">No materials.</p>
        )}
      </section>
    </main>
  );
}
