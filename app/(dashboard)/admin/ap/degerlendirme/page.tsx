import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/server/auth/context";
import { listManagedMocks, markingQueue } from "@/server/services/ap.service";

export const metadata: Metadata = { title: "AP değerlendirme sırası" };

const day = (v?: string, end = false) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(`${v}T${end ? "23:59:59" : "00:00:00"}+03:00`) : undefined);

/** Submitted attempts on the teacher's own mocks, oldest first; filter by mock and date. */
export default async function ApMarkingQueuePage({ searchParams }: { searchParams: Promise<{ mock?: string; from?: string; to?: string }> }) {
  const user = await requireStaff();
  const filter = await searchParams;
  const [mocks, queue] = await Promise.all([listManagedMocks(user), markingQueue(user, { mockId: filter.mock || undefined, from: day(filter.from), to: day(filter.to, true) })]);
  return (
    <main className="space-y-6">
      <Link href="/admin/ap" className="text-sm font-bold underline">← AP denemeleri</Link>
      <section className="dashboard-panel">
        <h1 className="page-title">Değerlendirme sırası</h1>
        <p className="page-copy mt-1">Teslim edilmiş denemeler. Çoktan seçmeli soruları denemenin sayfasındaki <b>Değerlendir</b> düğmesi topluca puanlar; yazılı cevapları burada tek tek değerlendir.</p>
        <form className="mt-4 flex flex-wrap items-end gap-3 text-sm">
          <label className="font-bold">Deneme
            <select name="mock" defaultValue={filter.mock ?? ""} className="mt-1 block rounded-lg border px-2 py-2 font-normal">
              <option value="">Tümü</option>
              {mocks.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
            </select>
          </label>
          <label className="font-bold">Başlangıç<input type="date" name="from" defaultValue={filter.from} className="mt-1 block rounded-lg border px-2 py-1.5 font-normal" /></label>
          <label className="font-bold">Bitiş<input type="date" name="to" defaultValue={filter.to} className="mt-1 block rounded-lg border px-2 py-1.5 font-normal" /></label>
          <button type="submit" className="ghost-button">Filtrele</button>
        </form>
      </section>
      <section className="dashboard-panel overflow-x-auto">
        {queue.length ? (
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="text-xs text-[color:var(--muted)]"><tr><th className="py-2">Öğrenci</th><th>Deneme</th><th>Teslim</th><th>Puanlanacak soru</th><th>Sekme değişimi</th><th /></tr></thead>
            <tbody>
              {queue.map((a) => (
                <tr key={a.id} className="border-t border-[color:var(--border)]">
                  <td className="py-2.5 font-bold">{a.studentName}</td>
                  <td>{a.mockTitle}</td>
                  <td>{a.submittedAt?.toLocaleString("tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" })}</td>
                  <td>{a.toMark}</td>
                  <td>{a.tabSwitches}</td>
                  <td className="text-right"><Link href={`/admin/ap/degerlendirme/${a.id}`} className="font-bold underline">Değerlendir</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm text-[color:var(--muted)]">Değerlendirme bekleyen deneme yok.</p>
        )}
      </section>
    </main>
  );
}
