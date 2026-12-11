import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, CalendarDays, Lock, MessageCircle, Video } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { listEnrollmentsForUser } from "@/server/services/learning.service";
import { LiveCalendar } from "@/components/dashboard/LiveCalendar";
import { MyGroupBookings } from "@/components/availability/MyGroupBookings";
import { renewGroupAction } from "@/app/actions/live-lessons";
import { RENEWAL_GRACE_MS, billingState, isMonthlyBilledCategory } from "@/lib/billing";
import { formatTRY } from "@/lib/pricing";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Canlı Derslerim", "My Live Lessons") };
}

/** The join link opens 30 minutes before a lesson and stays open until it ends. */
const JOIN_OPENS_MS = 30 * 60 * 1000;

function formatDateTime(date: Date, locale: "tr" | "en" = "tr") {
  return date.toLocaleString(locale === "en" ? "en-GB" : "tr-TR", { timeZone: "Europe/Istanbul", weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
}

export default async function LiveSessionsPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  const now = new Date();
  const enrollments = await listEnrollmentsForUser(user.id);
  const liveEnrollments = enrollments.filter(
    (e) =>
      isMonthlyBilledCategory(e.course.product.category) ||
      e.course.liveSessions.length > 0 ||
      e.course.deliveryFormat !== "RECORDED_ONLY",
  );

  const calendarSessions = liveEnrollments
    .filter((e) => billingState(e.paidThrough, now) !== "LOCKED")
    .flatMap((e) =>
      e.course.liveSessions.map((s) => ({
        id: s.id,
        title: s.title,
        courseId: e.courseId,
        courseTitle: e.course.product.title,
        startsAt: s.startsAt.toISOString(),
      })),
    )
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8 px-4 py-10 sm:px-6">
      <div>
        <p className="eyebrow">{L("Birlikte Öğrenelim", "Let's learn together")}</p>
        <h1 className="page-title">{L("Canlı Derslerim", "My live lessons")}</h1>
        <p className="page-copy">{L("Katıldığın grup dersleri, ödeme durumun ve yaklaşan canlı derslerin burada.", "Your group lessons, payment status and upcoming live lessons are here.")}</p>
      </div>

      <MyGroupBookings userId={user.id} showBookings={false} />

      {liveEnrollments.length === 0 ? (
        <div className="learning-empty">
          <CalendarDays size={32} className="mx-auto mb-4 text-[color:var(--accent)]" aria-hidden="true" />
          <h2 className="font-bold">{L("Henüz bir canlı gruba katılmadın.", "You haven't joined a live group yet.")}</h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-[color:var(--muted)]">
            {L("Haftalık grup takviminden sana uygun saati seç, “Gruba Katıl” ile ödemeni yap; grubun hemen burada görünsün.", "Pick a time that suits you from the weekly group calendar and pay with “Join group”; your group appears here right away.")}
          </p>
          <Link href="/group-lessons" className="primary-button mt-5">Grup derslerini incele</Link>
        </div>
      ) : (
        <div className="space-y-5">
          {liveEnrollments.map((e) => {
            const state = billingState(e.paidThrough, now);
            const monthly = isMonthlyBilledCategory(e.course.product.category);
            const lockAt = e.paidThrough ? new Date(e.paidThrough.getTime() + RENEWAL_GRACE_MS) : null;
            const upcoming = e.course.liveSessions.filter((s) => s.endsAt >= now && !s.cancelled).slice(0, 4);
            return (
              <article key={e.id} className="dashboard-panel">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-extrabold">{e.course.product.title}</h2>
                    {monthly && e.paidThrough ? (
                      <p className="mt-1 text-sm text-[color:var(--muted)]">
                        {L("Aylık ücret", "Monthly fee")}: <strong>{formatTRY(String(e.course.product.salePrice))}</strong> · {L("Ödenen dönem sonu", "Paid until")}:{" "}
                        <strong>{e.paidThrough.toLocaleDateString(intlLocale(locale), { timeZone: "Europe/Istanbul" })}</strong>
                      </p>
                    ) : null}
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-black ${
                      state === "ACTIVE" ? "bg-emerald-50 text-emerald-700" : state === "PAYMENT_DUE" ? "bg-amber-50 text-amber-800" : "bg-rose-50 text-rose-700"
                    }`}
                  >
                    {state === "ACTIVE" ? L("Aktif", "Active") : state === "PAYMENT_DUE" ? L("Ödeme bekleniyor", "Payment due") : L("Erişim durduruldu", "Access paused")}
                  </span>
                </div>

                {state === "PAYMENT_DUE" && lockAt ? (
                  <div role="status" className="mt-4 flex gap-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
                    <AlertTriangle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <p>
                      {locale === "en" ? <>Your monthly payment period has ended. To keep your lessons going, pay by <strong>{formatDateTime(lockAt, locale)}</strong>; otherwise your live lesson access will be paused.</> : <>Bir aylık ödeme dönemin doldu. Derslerine kesintisiz devam etmek için <strong>{formatDateTime(lockAt)}</strong> tarihine kadar ödemeni yap; aksi hâlde canlı ders erişimin durdurulur.</>}
                    </p>
                  </div>
                ) : null}
                {state === "LOCKED" ? (
                  <div role="alert" className="mt-4 flex gap-3 rounded-xl bg-rose-50 p-4 text-sm text-rose-900">
                    <Lock size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <p>{L("Aylık ödemen yapılmadığı için canlı ders erişimin durduruldu. Ödemeni yaptığın anda derslerine kaldığın yerden devam edebilirsin.", "Your live lesson access is paused because your monthly payment hasn't been made. As soon as you pay, you can pick up where you left off.")}</p>
                  </div>
                ) : null}

                <ul className="mt-5 divide-y divide-[color:var(--border)] rounded-2xl border border-[color:var(--border)]">
                  {upcoming.length ? (
                    upcoming.map((s) => {
                      const joinable = state !== "LOCKED" && s.meetingUrl && /^https:\/\//i.test(s.meetingUrl) && now.getTime() >= s.startsAt.getTime() - JOIN_OPENS_MS;
                      return (
                        <li key={s.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="text-sm font-bold">{s.title}</p>
                            <p className="mt-1 text-xs text-[color:var(--muted)]">{formatDateTime(s.startsAt, locale)}</p>
                          </div>
                          {state === "LOCKED" ? (
                            <form action={renewGroupAction.bind(null, e.courseId)}>
                              <button type="submit" className="primary-button text-xs">{L("Devam etmek için öde", "Pay to continue")}</button>
                            </form>
                          ) : joinable ? (
                            <a href={s.meetingUrl!} target="_blank" rel="noopener noreferrer" className="primary-button text-xs">
                              <Video size={16} aria-hidden="true" /> {L("Derse Katıl", "Join the lesson")}
                            </a>
                          ) : (
                            <div className="text-right">
                              <button type="button" disabled className="primary-button text-xs">
                                <Video size={16} aria-hidden="true" /> {L("Derse Katıl", "Join the lesson")}
                              </button>
                              <p className="mt-1 text-[11px] text-[color:var(--muted)]">
                                {s.meetingUrl ? L("Bağlantı dersten 30 dk önce açılır", "The link opens 30 min before the lesson") : L("Bağlantı eğitmenin tarafından paylaşılacak", "Your teacher will share the link")}
                              </p>
                            </div>
                          )}
                        </li>
                      );
                    })
                  ) : (
                    <li className="p-4 text-sm text-[color:var(--muted)]">
                      {locale === "en" ? <>No upcoming live lessons. You can choose a time from the <Link href="/group-lessons" className="font-bold text-[color:var(--accent-strong)] underline">weekly calendar</Link>.</> : <>Yaklaşan canlı ders bulunmuyor. <Link href="/group-lessons" className="font-bold text-[color:var(--accent-strong)] underline">Haftalık takvimden</Link> ders saati seçebilirsin.</>}
                    </li>
                  )}
                </ul>

                <div className="mt-5 flex flex-wrap gap-3">
                  {state === "PAYMENT_DUE" ? (
                    <form action={renewGroupAction.bind(null, e.courseId)}>
                      <button type="submit" className="primary-button">{L("Ödemeyi yap", "Make the payment")}</button>
                    </form>
                  ) : null}
                  <Link href={`/dashboard/mesajlar?course=${e.courseId}`} className="secondary-button">
                    <MessageCircle size={17} aria-hidden="true" /> {L("Öğretmenine mesaj gönder", "Message your teacher")}
                  </Link>
                  <Link href={`/dashboard/courses/${e.courseId}`} className="ghost-button">{L("Grup sayfasını aç", "Open the group page")}</Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {calendarSessions.length ? (
        <LiveCalendar sessions={calendarSessions} today={now.toISOString()} />
      ) : null}
    </div>
  );
}
