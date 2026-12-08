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
export const dynamic = "force-dynamic";
export default async function GroupLessonPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ hata?: string }>;
}) {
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
  // Çırak / Uzman: a monthly allowance of single sessions, counted in the month the lesson takes place.
  const planLessons = user && !entitled ? await quota(user, "liveLessons", slot.startsAt) : null;
  const perk = planLessons?.included ? planLessons : null;
  const monthly = isMonthlyBilledCategory(slot.course.product.category);
  const isFavorite = (await favoriteProductIds(user?.id)).has(slot.course.productId);
  const alternatives = !a.canEnroll ? await nearestGroupSlots(id) : [];
  return (
    <main className="mx-auto max-w-5xl px-5 py-12">
      <AvailabilityRefresh />
      <Link href="/group-lessons" className="text-sm font-bold text-blue-700">
        ← Haftalık dersler
      </Link>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="page-title !mt-0">
          {enrolled ? "Grup kaydın" : "Bu gruba katıl"}
        </h1>
        <FavoriteButton productId={slot.course.productId} initial={isFavorite} title={slot.course.product.title} variant="full" />
      </div>
      <div className="mt-7 grid gap-6 md:grid-cols-2">
        <SlotCard slot={slot} />
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-xl font-bold">
            {lessonDate(slot.startsAt)} · {lessonTime(slot.startsAt)}
          </h2>
          <p className="mt-2 text-slate-600">
            Türkiye saati ·{" "}
            {Math.round(
              (slot.endsAt.getTime() - slot.startsAt.getTime()) / 60000,
            )}{" "}
            dakika
          </p>
          <p className="mt-5 font-bold">
            {a.actual
              ? `${a.actual} / ${a.capacity} öğrenci kayıtlı · ${a.remaining} yer kaldı`
              : `Henüz kayıt yok · ${a.capacity} kişilik grup`}
          </p>
          {enrolled ? (
            <>
              <p className="mt-4 font-bold text-emerald-700">
                Bu derse kayıtlısın.
                {slot.cancelled ? " Ders iptal edildi." : ""}
              </p>
              <BookingForm id={id} booked />
            </>
          ) : !a.canEnroll ? (
            <div className="mt-5">
              <p role="status" className="font-bold text-rose-700">
                {a.status === "FULL"
                  ? "Üzgünüz, bu grup dolmuştur. Lütfen farklı bir ders saati seç."
                  : "Bu gruba şu anda kayıt alınmıyor. Aşağıdaki alternatifleri incele."}
              </p>
              {alternatives.length ? (
                <a href="#alternatives" className="ghost-button mt-3 inline-flex">
                  Diğer Saatleri Gör
                </a>
              ) : (
                <Link href="/group-lessons" className="ghost-button mt-3 inline-flex">
                  Diğer Saatleri Gör
                </Link>
              )}
            </div>
          ) : !user ? (
            <Link
              className="primary-button mt-5"
              href={`/sign-in?next=${encodeURIComponent(`/group-lessons/${id}`)}`}
            >
              Giriş yap ve gruba katıl
            </Link>
          ) : entitled ? (
            <BookingForm id={id} booked={false} />
          ) : locked ? (
            <>
              <p className="mt-4 text-sm leading-6">
                Bu grubun aylık ödemesi yapılmadığı için erişimin durduruldu. Ödemeni yaptığında bu derse hemen kaydolabilirsin.
              </p>
              <form action={renewGroupAction.bind(null, slot.courseId)}>
                <button className="primary-button mt-5">Devam etmek için öde</button>
              </form>
            </>
          ) : (
            <>
              <p className="mt-4 text-sm leading-6">
                {monthly
                  ? `Bu grup aylık ücretlidir: ${formatTRY(String(slot.course.product.salePrice))} / ay. Ödemen onaylandığında bu ders saati ve grubun sonraki haftalık dersleri Canlı Derslerim bölümüne otomatik eklenir. Her ay sonunda ödeme hatırlatması alırsın.`
                  : `Bu ders ${slot.course.product.title} paketine dahildir (${formatTRY(String(slot.course.product.salePrice))}). Ödemen onaylandığında ders Canlı Derslerim bölümüne otomatik eklenir.`}
              </p>
              {perk ? (
                perk.remaining > 0 ? (
                  <form action={bookWithPlanAction.bind(null, id)}>
                    <button className="primary-button mt-5 w-full">{perk.lifetime ? "Ücretsiz canlı ders hakkınla katıl" : "Planınla bu derse katıl"}</button>
                    <p className="mt-2 text-xs text-[color:var(--muted)]">
                      {perk.lifetime
                        ? `Ücretsiz planda ${perk.limit} canlı ders hakkın var. Ders, ${FREE_LIVE_LESSON_MIN_LEARNERS} kişilik katılım sayısına ulaşınca yapılır.`
                        : `Bu ay ${perk.used}/${perk.limit} canlı ders hakkını kullandın; bu ders 1 hak kullanır.`}
                    </p>
                  </form>
                ) : (
                  <p className="mt-5 rounded-xl bg-amber-50 p-3 text-sm font-bold text-amber-900">{perk.lifetime ? "Ücretsiz plandaki canlı ders hakkını kullandın. Çırak planında ayda 2, Uzman planında ayda 4 canlı ders var." : `Bu ayki ${perk.limit} canlı ders hakkını kullandın; yeni ay başında yenilenir.`}</p>
                )
              ) : null}
              {hata ? <p role="alert" className="mt-3 text-sm font-semibold text-[color:var(--danger)]">{hata}</p> : null}
              <form action={joinGroupAction.bind(null, id)}>
                <button className={`${perk ? "secondary-button" : "primary-button"} mt-5 w-full`}>Gruba Katıl</button>
              </form>
              <form action={purchaseSlotAction.bind(null, id)}>
                <button className="ghost-button mt-2 w-full">Grup programını incele</button>
              </form>
            </>
          )}
        </section>
      </div>
      {!a.canEnroll && (
        <section id="alternatives" className="mt-10 scroll-mt-24">
          <h2 className="mb-4 text-2xl font-bold">En yakın uygun dersler</h2>
          {alternatives.length ? (
            <div className="grid gap-4 md:grid-cols-3">
              {alternatives.map((s) => (
                <SlotCard key={s.id} slot={s} />
              ))}
            </div>
          ) : (
            <Link href="/group-lessons" className="text-blue-700 underline">
              Haftalık takvimi incele
            </Link>
          )}
        </section>
      )}
    </main>
  );
}
