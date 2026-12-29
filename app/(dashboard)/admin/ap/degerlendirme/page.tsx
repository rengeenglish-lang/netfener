import type { Metadata } from "next";
import Link from "next/link";
import { apViewer, requireApStaff } from "@/server/auth/context";
import { listManagedMocks, markingQueue } from "@/server/services/ap.service";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "AP değerlendirme sırası", "AP marking queue") };
}

const day = (v?: string, end = false) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(`${v}T${end ? "23:59:59" : "00:00:00"}+03:00`) : undefined);

/** Submitted attempts on the teacher's own mocks, oldest first; filter by mock and date. */
export default async function ApMarkingQueuePage({ searchParams }: { searchParams: Promise<{ mock?: string; from?: string; to?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await apViewer(await requireApStaff());
  const filter = await searchParams;
  const [mocks, queue] = await Promise.all([listManagedMocks(user), markingQueue(user, { mockId: filter.mock || undefined, from: day(filter.from), to: day(filter.to, true) })]);
  return (
    <main lang={locale} className="space-y-6">
      <Link href="/admin/ap" className="text-sm font-bold underline">{L("← AP denemeleri", "← AP mocks")}</Link>
      <section className="dashboard-panel">
        <h1 className="page-title">{L("Değerlendirme sırası", "Marking queue")}</h1>
        {locale === "tr" ? (
          <p className="page-copy mt-1">Gönderilmiş denemeler. Deneme sayfasındaki <b>Değerlendir</b> düğmesi tüm çoktan seçmeli cevapları bir kerede değerlendirir; yazılı cevapları burada tek tek değerlendirin.</p>
        ) : (
          <p className="page-copy mt-1">Submitted attempts. The <b>{L("Değerlendir", "Mark")}</b> button on the mock&rsquo;s page marks all multiple-choice answers at once; mark written answers here one by one.</p>
        )}
        <form className="mt-4 flex flex-wrap items-end gap-3 text-sm">
          <label className="font-bold">{L("Deneme", "Mock")}
            <select name="mock" defaultValue={filter.mock ?? ""} className="mt-1 block rounded-lg border px-2 py-2 font-normal">
              <option value="">{L("Tümü", "All")}</option>
              {mocks.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
            </select>
          </label>
          <label className="font-bold">{L("Başlangıç", "From")}<input type="date" name="from" defaultValue={filter.from} className="mt-1 block rounded-lg border px-2 py-1.5 font-normal" /></label>
          <label className="font-bold">{L("Bitiş", "To")}<input type="date" name="to" defaultValue={filter.to} className="mt-1 block rounded-lg border px-2 py-1.5 font-normal" /></label>
          <button type="submit" className="ghost-button">{L("Filtrele", "Filter")}</button>
        </form>
      </section>
      <section className="dashboard-panel overflow-x-auto">
        {queue.length ? (
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="text-xs text-[color:var(--muted)]"><tr><th className="py-2">{L("Öğrenci", "Student")}</th><th>{L("Deneme", "Mock")}</th><th>{L("Gönderildi", "Submitted")}</th><th>{L("Değerlendirilecek soru", "Questions to mark")}</th><th>{L("Sekme değişimi", "Tab switches")}</th><th /></tr></thead>
            <tbody>
              {queue.map((a) => (
                <tr key={a.id} className="border-t border-[color:var(--border)]">
                  <td className="py-2.5 font-bold">{a.studentName}</td>
                  <td>{a.mockTitle}</td>
                  <td>{a.submittedAt?.toLocaleString(locale === "tr" ? "tr-TR" : "en-GB", { timeZone: "Europe/Istanbul", dateStyle: "short", timeStyle: "short" })}</td>
                  <td>{a.toMark}</td>
                  <td>{a.tabSwitches}</td>
                  <td className="text-right"><Link href={`/admin/ap/degerlendirme/${a.id}`} className="font-bold underline">{L("Değerlendir", "Mark")}</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm text-[color:var(--muted)]">{L("Değerlendirme bekleyen deneme yok.", "No attempts are waiting to be marked.")}</p>
        )}
      </section>
    </main>
  );
}
