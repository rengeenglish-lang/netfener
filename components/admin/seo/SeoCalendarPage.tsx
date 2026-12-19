import Link from "next/link";
import { getSeoCalendar } from "@/server/services/seo/publishing.service";
import { intlLocale, t, type Locale } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
const whenIn = (locale: Locale) => (v: Date | null) =>
  v
    ? new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Istanbul" }).format(v)
    : "—";
export async function SeoCalendarPage({ actorId }: { actorId: string }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const when = whenIn(locale);
  const rows = await getSeoCalendar(actorId);
  const groups = [
    ["scheduled", L("Zamanlandı", "Scheduled"), rows.filter((r) => r.status === "DRAFT" && r.scheduledFor)],
    ["approved", L("Yayın için onaylı", "Approved for publishing"), rows.filter((r) => r.status === "DRAFT" && !r.scheduledFor && r.approvedAt)],
    ["published", L("Yayında", "Published"), rows.filter((r) => r.status === "PUBLISHED")],
  ] as const;
  return (
    <section className="space-y-5">
      <h2 className="text-2xl font-bold">{L("İçerik takvimi", "Content calendar")}</h2>
      <p>
        {L("Liste görünümü. Yalnızca bir yönetici tarafından onaylanan, zamanlanan veya yayınlanan makaleler görünür. Zamanlanan yayınlar 3 saatte bir çalışan Vercel Cron’da kapı yeniden denetlenerek yayınlanır. Ay/hafta görünümü ve sürükle-bırak sonraki aşamadadır.", "List view. Only articles an admin approved, scheduled or published appear. Scheduled posts are published by Vercel Cron, which runs every 3 hours and checks the gate again. A month/week view and drag-and-drop come later.")}
      </p>
      {groups.map(([kind, title, items]) => (
        <section key={title} className="dashboard-panel space-y-3 p-5" aria-label={title}>
          <h3 className="text-lg font-bold">
            {title} ({items.length})
          </h3>
          {items.length ? (
            <ul className="space-y-2">
              {items.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <Link className="font-semibold underline" href={`/admin/seo/studio/${r.id}`}>
                    {r.title}
                  </Link>
                  <span>
                    {kind === "scheduled"
                      ? when(r.scheduledFor)
                      : kind === "published"
                        ? when(r.publishedAt)
                        : `${L("Onay", "Approved")}: ${when(r.approvedAt)}`}
                  </span>
                  {r.scheduleError ? <span role="alert">{L("Durduruldu", "Stopped")}: {r.scheduleError}</span> : null}
                </li>
              ))}
            </ul>
          ) : (
            <p>{L("Kayıt yok.", "Nothing here.")}</p>
          )}
        </section>
      ))}
    </section>
  );
}
