import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/server/db";
import { getGroupSlot } from "@/server/services/group-availability.service";
import {
  localDate,
  lessonTime,
  STATUS_LABELS,
  STATUS_LABELS_EN,
  DEFAULT_CAPACITY,
} from "@/lib/availability";
import { AdminSlotForm } from "@/components/availability/AdminSlotForm";
import { AdminSlotActions } from "@/components/availability/AdminSlotActions";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
export default async function EditGroupSlotPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { id } = await params;
  const slot = await getGroupSlot(id, true);
  if (!slot) notFound();
  const [courses, teachers, bookings, series] = await Promise.all([
    db.course.findMany({ include: { product: true } }),
    db.user.findMany({
      where: { role: { in: ["ADMIN", "TEACHER"] }, isActive: true },
      select: { id: true, name: true },
    }),
    db.groupLessonEnrollment.findMany({
      where: { slotId: id },
      include: { student: { select: { name: true, email: true } } },
      orderBy: { enrolledAt: "asc" },
    }),
    slot.recurringSeriesId
      ? db.groupLessonSeries.findUnique({
          where: { id: slot.recurringSeriesId },
          include: { _count: { select: { sessions: true } } },
        })
      : null,
  ]);
  return (
    <>
      <Link href="/admin/group-availability" className="text-blue-700">
        ← {L("Grup uygunluğu", "Group availability")}
      </Link>
      <h1 className="page-title my-6">{L("Ders yönetimi", "Manage lesson")}</h1>
      <div className="mb-6 rounded-xl bg-blue-50 p-5">
        <p className="font-bold">
          {locale === "en" ? STATUS_LABELS_EN[slot.availability.status] : STATUS_LABELS[slot.availability.status]} · {L(`${slot.availability.actual} gerçek öğrenci · ${slot.availability.remaining} gerçek yer`, `${slot.availability.actual} real students · ${slot.availability.remaining} real seats left`)}
        </p>
        <p className="mt-2">
          {slot.enrollmentOpen ? L("Kayıt açık", "Enrolment open") : L("Kayıt kapalı", "Enrolment closed")}
          {slot.cancelled ? L(" · DERS İPTAL EDİLDİ", " · LESSON CANCELLED") : ""}
        </p>
        {series && (
          <p className="mt-2 text-sm">
            {L(`Haftalık seri: ${series._count.sessions} ders · Son tarih ${localDate(series.repeatUntil)}. Tek ders veya bu dersten sonrasını düzenleyebilirsiniz.`, `Weekly series: ${series._count.sessions} lessons · Last date ${localDate(series.repeatUntil)}. You can edit one lesson or this one and those after it.`)}
          </p>
        )}
      </div>
      <AdminSlotForm
        key={slot.updatedAt.toISOString()}
        actual={slot.availability.actual}
        courses={courses.map((c) => ({ id: c.id, title: c.product.title }))}
        teachers={teachers}
        slot={{
          id,
          title: slot.title,
          courseId: slot.courseId,
          date: localDate(slot.startsAt),
          time: lessonTime(slot.startsAt),
          duration: Math.round(
            (slot.endsAt.getTime() - slot.startsAt.getTime()) / 60000,
          ),
          capacity: slot.capacity ?? DEFAULT_CAPACITY,
          instructorId: slot.instructorId ?? undefined,
          adminNotes: slot.adminNotes ?? undefined,
          meetingUrl: slot.meetingUrl ?? undefined,
          enrollmentOpen: slot.enrollmentOpen,
          recurringSeriesId: slot.recurringSeriesId ?? undefined,
        }}
      />
      <AdminSlotActions id={id} />
      <section className="mt-8">
        <h2 className="text-xl font-bold">{L("Gerçek öğrenci kayıtları", "Real student enrolments")}</h2>
        {!bookings.length ? (
          <p className="mt-3">
            {L("Henüz gerçek öğrenci kaydı yok. Demo doluluğu bu listede görünmez.", "No real student enrolments yet. Demo fill-up doesn’t show in this list.")}
          </p>
        ) : (
          <ul className="mt-4 divide-y rounded-xl border bg-white">
            {bookings.map((b) => (
              <li key={b.id} className="p-4">
                <strong>{b.student.name}</strong>
                <p className="break-all text-sm text-slate-600">
                  {b.student.email}
                </p>
                <p className="text-sm">
                  {b.status === "ACTIVE" ? L("Aktif", "Active") : L("İptal", "Cancelled")} ·{" "}
                  {localDate(b.enrolledAt)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
