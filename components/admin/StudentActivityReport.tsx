import Link from "next/link";
import { ACTIVITY_AREAS, REPORT_PERIODS, activityAreaLabel, reportPeriodLabel, type ActivityArea, type ActivityReport, type ReportPeriod } from "@/server/services/student-activity-report.service";
import { intlLocale, t, type Locale } from "@/lib/i18n";

/** Rows shown on the page; the spreadsheet always holds the full period. */
const SHOWN = 200;

type Props = { studentId: string; report: ActivityReport; period: ReportPeriod; area: ActivityArea | null; locale: Locale };

export function StudentActivityReport({ studentId, report, period, area, locale }: Props) {
  const L = (tr: string, en: string) => t(locale, tr, en);
  const href = (next: { period?: ReportPeriod; area?: ActivityArea | null }) => {
    const query = new URLSearchParams({ period: next.period ?? period });
    const nextArea = next.area === undefined ? area : next.area;
    if (nextArea) query.set("area", nextArea);
    return `/admin/students/${studentId}?${query}#activity`;
  };
  const dateTime = (date: Date) => date.toLocaleString(intlLocale(locale), { timeZone: "Europe/Istanbul", dateStyle: "medium", timeStyle: "short" });
  const dayTitle = (date: Date) => date.toLocaleDateString(intlLocale(locale), { timeZone: "Europe/Istanbul", weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const time = (date: Date) => date.toLocaleTimeString(intlLocale(locale), { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit" });

  const filtered = area ? report.events.filter((event) => event.area === area) : report.events;
  const shown = filtered.slice(0, SHOWN);
  const days: { key: string; date: Date; events: typeof shown }[] = [];
  for (const event of shown) {
    const key = event.at.toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" });
    const last = days.at(-1);
    if (last?.key === key) last.events.push(event);
    else days.push({ key, date: event.at, events: [event] });
  }
  const chip = (active: boolean) => `rounded-full border px-3 py-1 text-xs font-bold ${active ? "border-[color:var(--accent)] bg-[color:var(--accent-soft)] text-[color:var(--accent-strong)]" : "border-[color:var(--border)] text-[color:var(--muted)] hover:border-[color:var(--border-strong)]"}`;

  return (
    <section id="activity" className="dashboard-panel mt-6 scroll-mt-24">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="section-title !text-lg">{L("Etkinlik raporu", "Activity report")}</h2>
          <p className="mt-1 text-sm text-[color:var(--muted)]">{L("Öğrencinin Netfener'deki tüm etkinlikleri: girişler, çalışma, testler, pratik, kurslar, canlı dersler, siparişler ve mesajlar.", "Everything this student did on Netfener: sign-ins, study, tests, practice, courses, live lessons, orders and messages.")}</p>
        </div>
        <a href={`/api/admin/students/${studentId}/activity?period=${period}`} className="rounded-full border border-[color:var(--border-strong)] px-4 py-2 text-sm font-bold text-[color:var(--accent-strong)] hover:bg-[color:var(--accent-soft)]" download>
          {L("Excel (CSV) indir", "Download CSV")}
        </a>
      </div>

      <nav className="mt-4 flex flex-wrap gap-2" aria-label={L("Dönem", "Period")}>
        {REPORT_PERIODS.map((option) => <Link key={option} href={href({ period: option })} className={chip(option === period)} aria-current={option === period ? "true" : undefined}>{reportPeriodLabel(option, locale)}</Link>)}
      </nav>

      <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { value: report.lastActiveAt ? dateTime(report.lastActiveAt) : "—", label: L("Son etkinlik", "Last active") },
          { value: String(report.activeDays), label: L("Aktif gün", "Active days") },
          { value: String(report.events.length), label: L("Etkinlik", "Events") },
          { value: String(report.pageViews), label: L("Sayfa görüntüleme", "Page views") },
        ].map((stat) => (
          <div key={stat.label} className="learning-stat"><div><strong className="!text-base">{stat.value}</strong><span>{stat.label}</span></div></div>
        ))}
      </div>
      <p className="mt-2 text-xs text-[color:var(--muted)]">{L("Kayıt tarihi", "Joined")}: {dateTime(report.joinedAt)}</p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {report.summary.map((row) => (
          <Link key={row.area} href={href({ area: area === row.area ? null : row.area })} className={`rounded-2xl border p-4 transition-colors ${area === row.area ? "border-[color:var(--accent)] bg-[color:var(--accent-soft)]" : "border-[color:var(--border)] hover:border-[color:var(--border-strong)]"}`}>
            <span className="flex items-baseline justify-between gap-2">
              <span className="font-bold text-[color:var(--foreground)]">{activityAreaLabel(row.area, locale)}</span>
              <span className="text-sm font-bold text-[color:var(--accent-strong)]">{row.count}</span>
            </span>
            <ul className="mt-2 space-y-1 text-xs text-[color:var(--muted)]">{row.facts.map((fact) => <li key={fact}>{fact}</li>)}</ul>
          </Link>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <span className="text-sm font-bold">{L("Zaman çizelgesi", "Timeline")}</span>
        <Link href={href({ area: null })} className={chip(!area)}>{L("Tümü", "All")}</Link>
        {ACTIVITY_AREAS.map((option) => <Link key={option} href={href({ area: option })} className={chip(area === option)}>{activityAreaLabel(option, locale)}</Link>)}
      </div>

      {days.length ? (
        <ol className="mt-4 space-y-5">
          {days.map((day) => (
            <li key={day.key}>
              <p className="text-xs font-bold uppercase tracking-wide text-[color:var(--muted)]">{dayTitle(day.date)}</p>
              <ul className="mt-2 divide-y divide-[color:var(--border)] rounded-2xl border border-[color:var(--border)]">
                {day.events.map((event, index) => (
                  <li key={`${event.at.toISOString()}-${index}`} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-4 py-2.5 text-sm">
                    <span className="w-12 shrink-0 tabular-nums text-[color:var(--muted)]">{time(event.at)}</span>
                    <span className="rounded-full bg-[color:var(--accent-soft)] px-2 py-0.5 text-[11px] font-bold text-[color:var(--accent-strong)]">{activityAreaLabel(event.area, locale)}</span>
                    <span className="font-semibold text-[color:var(--foreground)]">{event.title}</span>
                    {event.detail ? <span className="basis-full pl-[3.75rem] text-[color:var(--muted)] sm:basis-auto sm:pl-0">{event.detail}</span> : null}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-4 text-sm text-[color:var(--muted)]">{L("Bu dönemde etkinlik yok.", "No activity in this period.")}</p>
      )}

      {filtered.length > SHOWN || report.truncated ? (
        <p className="mt-4 text-xs text-[color:var(--muted)]">
          {filtered.length > SHOWN ? L(`En yeni ${SHOWN} etkinlik gösteriliyor; tamamı (${filtered.length}) CSV dosyasında. `, `Showing the newest ${SHOWN} events; all ${filtered.length} are in the CSV. `) : null}
          {report.truncated ? L("Bu dönemde çok fazla kayıt var; en eski kayıtlardan bazıları rapora girmedi. Daha kısa bir dönem seçin.", "This period has a very large number of records; some of the oldest are not included. Choose a shorter period.") : null}
        </p>
      ) : null}
    </section>
  );
}
