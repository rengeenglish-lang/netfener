import Link from "next/link";
import { notFound } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { db } from "@/server/db";
import {
  getGroupSlot,
  nearestGroupSlots,
} from "@/server/services/group-availability.service";
import { lessonDate, lessonTime } from "@/lib/availability";
import { BookingForm } from "@/components/availability/BookingForm";
import { SlotCard } from "@/components/availability/SlotCard";
import { AvailabilityRefresh } from "@/components/availability/AvailabilityRefresh";
import { purchaseSlotAction } from "@/app/actions/group-availability";
import { joinGroupAction, renewGroupAction } from "@/app/actions/live-lessons";
import { bookWithPlanAction } from "@/app/actions/plans";
import { quota } from "@/server/services/plan-quotas.service";
import { FREE_LIVE_LESSON_MIN_LEARNERS } from "@/lib/plans";
import { enrollmentGrantsAccess } from "@/lib/diagnostics/access";
import { billingState, isMonthlyBilledCategory } from "@/lib/billing";
import { formatTRY } from "@/lib/pricing";
import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import { favoriteProductIds } from "@/server/services/favorites.service";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
export const dynamic = "force-dynamic";
export default async function GroupLessonPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ hata?: string }>;
}) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { id } = await params;
  const { hata } = await searchParams;
  const [slot, user] = await Promise.all([getGroupSlot(id), getAuthContext()]);
  if (!slot) notFound();
  const a = slot.availability;
  const booking = user
    ? await db.groupLessonEnrollment.findUnique({
        where: { slotId_studentId: { slotId: id, studentId: user.id } },
      })
    : null;
  const enrolled = booking?.status === "ACTIVE";
  const access = user
    ? await db.enrollment.findUnique({
        where: {
          userId_courseId: { userId: user.id, courseId: slot.courseId },
        },
      })
    : null;
  const entitled = enrollmentGrantsAccess(access);
  const locked = access?.status === "ACTIVE" && billingState(access.paidThrough) === "LOCKED";
  // Pro / Premium: a monthly allowance of single sessions, counted in the month the lesson takes place.
  const planLessons = user && !entitled ? await quota(user, "liveLessons", slot.startsAt) : null;
  const perk = planLessons?.included ? planLessons : null;
  const monthly = isMonthlyBilledCategory(slot.course.product.category);
  const isFavorite = (await favoriteProductIds(user?.id)).has(slot.course.productId);
  const alternatives = !a.canEnroll ? await nearestGroupSlots(id) : [];
  return (
    <main className="mx-auto max-w-5xl px-5 py-12">
      <AvailabilityRefresh />
      <Link href="/group-lessons" className="text-sm font-bold text-blue-700">
        {L("← Haftalık dersler", "← Weekly lessons")}
      </Link>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title !mt-0">
          {enrolled ? L("Grup kaydın", "Your group enrolment") : L("Bu gruba katıl", "Join this group")}
        </h1>
        <FavoriteButton productId={slot.course.productId} initial={isFavorite} title={slot.course.product.title} variant="full" />
      </div>
      <div className="mt-7 grid gap-6 md:grid-cols-2">
        <SlotCard slot={slot} locale={locale} />
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-bold">
            {lessonDate(slot.startsAt, locale)} · {lessonTime(slot.startsAt, locale)}
          </h2>
          <p className="mt-2 text-slate-600">
            {L("Türkiye saati", "Turkey time")} ·{" "}
            {Math.round(
              (slot.endsAt.getTime() - slot.startsAt.getTime()) / 60000,
            )}{" "}
            {L("dakika", "minutes")}
          </p>
          <p className="mt-5 font-bold">
            {a.actual
              ? L(`${a.actual} / ${a.capacity} öğrenci kayıtlı · ${a.remaining} yer kaldı`, `${a.actual} / ${a.capacity} students enrolled · ${a.remaining} places left`)
              : L(`Henüz kayıt yok · ${a.capacity} kişilik grup`, `No enrolments yet · group of ${a.capacity}`)}
          </p>
          {enrolled ? (
            <>
              <p className="mt-4 font-bold text-emerald-700">
                {L("Bu derse kayıtlısın.", "You are enrolled in this lesson.")}
                {slot.cancelled ? " Ders iptal edildi." : ""}
              </p>
              <BookingForm id={id} booked />
            </>
          ) : !a.canEnroll ? (
            <div className="mt-5">
              <p role="status" className="font-bold text-rose-700">
                {a.status === "FULL"
                  ? L("Üzgünüz, bu grup dolmuştur. Lütfen farklı bir ders saati seç.", "Sorry, this group is full. Please choose another lesson time.")
                  : L("Bu gruba şu anda kayıt alınmıyor. Aşağıdaki alternatifleri incele.", "This group is not taking enrolments right now. See the alternatives below.")}
              </p>
              {alternatives.length ? (
                <a href="#alternatives" className="ghost-button mt-3 inline-flex">
                  {L("Diğer Saatleri Gör", "See other times")}
                </a>
              ) : (
                <Link href="/group-lessons" className="ghost-button mt-3 inline-flex">
                  {L("Diğer Saatleri Gör", "See other times")}
                </Link>
              )}
            </div>
          ) : !user ? (
            <Link
              className="primary-button mt-5"
              href={`/sign-in?next=${encodeURIComponent(`/group-lessons/${id}`)}`}
            >
              {L("Giriş yap ve gruba katıl", "Sign in and join the group")}
            </Link>
          ) : entitled ? (
            <BookingForm id={id} booked={false} />
          ) : locked ? (
            <>
              <p className="mt-4 text-sm leading-6">
                {L("Bu grubun aylık ödemesi yapılmadığı için erişimin durduruldu. Ödemeni yaptığında bu derse hemen kaydolabilirsin.", "Your access was paused because this group’s monthly payment was not made. Once you pay, you can enrol in this lesson straight away.")}
              </p>
              <form action={renewGroupAction.bind(null, slot.courseId)}>
                <button className="primary-button mt-5">{L("Devam etmek için öde", "Pay to continue")}</button>
              </form>
            </>
          ) : (
            <>
              <p className="mt-4 text-sm leading-6">
                {monthly
                  ? L(`Bu grup aylık ücretlidir: ${formatTRY(String(slot.course.product.salePrice))} / ay. Ödemen onaylandığında bu ders saati ve grubun sonraki haftalık dersleri Canlı Derslerim bölümüne otomatik eklenir. Her ay sonunda ödeme hatırlatması alırsın.`, `This group is paid monthly: ${formatTRY(String(slot.course.product.salePrice))} / month. When your payment is approved, this lesson time and the group’s next weekly lessons are added to My Live Lessons automatically. You get a payment reminder at the end of each month.`)
                  : L(`Bu ders ${slot.course.product.title} paketine dahildir (${formatTRY(String(slot.course.product.salePrice))}). Ödemen onaylandığında ders Canlı Derslerim bölümüne otomatik eklenir.`, `This lesson is part of the ${slot.course.product.title} package (${formatTRY(String(slot.course.product.salePrice))}). When your payment is approved, the lesson is added to My Live Lessons automatically.`)}
              </p>
              {perk ? (
                perk.remaining > 0 ? (
                  <form action={bookWithPlanAction.bind(null, id)}>
                    <button className="primary-button mt-5 w-full">{perk.lifetime ? L("Ücretsiz canlı ders hakkınla katıl", "Join with your free live lesson") : L("Planınla bu derse katıl", "Join this lesson with your plan")}</button>
                    <p className="mt-2 text-xs text-[color:var(--muted)]">
                      {perk.lifetime
                        ? L(`Ücretsiz planda ${perk.limit} canlı ders hakkın var. Ders, ${FREE_LIVE_LESSON_MIN_LEARNERS} kişilik katılım sayısına ulaşınca yapılır.`, `On the free plan you have ${perk.limit} live lesson. The lesson takes place once ${FREE_LIVE_LESSON_MIN_LEARNERS} learners have joined.`)
                        : L(`Bu ay ${perk.used}/${perk.limit} canlı ders hakkını kullandın; bu ders 1 hak kullanır.`, `You have used ${perk.used}/${perk.limit} live lessons this month; this lesson uses 1.`)}
                    </p>
                  </form>
                ) : (
                  <p className="mt-5 rounded-xl bg-amber-50 p-3 text-sm font-bold text-amber-900">{perk.lifetime ? L("Ücretsiz plandaki canlı ders hakkını kullandın. Pro planında ayda 2, Premium planında ayda 4 canlı ders var.", "You have used the live lesson on the free plan. Pro has 2 live lessons a month and Premium 4.") : L(`Bu ayki ${perk.limit} canlı ders hakkını kullandın; yeni ay başında yenilenir.`, `You have used this month’s ${perk.limit} live lessons; they renew at the start of the new month.`)}</p>
                )
              ) : null}
              {hata ? <p role="alert" className="mt-3 text-sm font-semibold text-[color:var(--danger)]">{hata}</p> : null}
              <form action={joinGroupAction.bind(null, id)}>
                <button className={`${perk ? "secondary-button" : "primary-button"} mt-5 w-full`}>{L("Gruba Katıl", "Join the group")}</button>
              </form>
              <form action={purchaseSlotAction.bind(null, id)}>
                <button className="ghost-button mt-2 w-full">{L("Grup programını incele", "See the group programme")}</button>
              </form>
            </>
          )}
        </section>
      </div>
      {!a.canEnroll && (
        <section id="alternatives" className="mt-10 scroll-mt-24">
          <h2 className="mb-4 text-2xl font-bold">{L("En yakın uygun dersler", "Nearest available lessons")}</h2>
          {alternatives.length ? (
            <div className="grid gap-4 md:grid-cols-3">
              {alternatives.map((s) => (
                <SlotCard key={s.id} slot={s} locale={locale} />
              ))}
            </div>
          ) : (
            <Link href="/group-lessons" className="text-blue-700 underline">
              {L("Haftalık takvimi incele", "See the weekly timetable")}
            </Link>
          )}
        </section>
      )}
    </main>
  );
}
