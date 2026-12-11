import Link from "next/link";
import {
  lessonTime,
  lessonDate,
  lessonWeekday,
  groupExamLabel,
  STATUS_LABELS,
  STATUS_LABELS_EN,
} from "@/lib/availability";
import { t, type Locale } from "@/lib/i18n";
import type { GroupSlot } from "@/server/services/group-availability.service";
import { AdminSlotCardButton } from "./AdminSlotCardButton";
const tones = {
  AVAILABLE: "bg-emerald-50 text-emerald-800",
  ALMOST_FULL: "bg-amber-50 text-amber-900",
  FULL: "bg-rose-50 text-rose-800",
  CLOSED: "bg-rose-50 text-rose-800",
  CANCELLED: "bg-slate-100 text-slate-600",
};
const bars = {
  AVAILABLE: "bg-emerald-500",
  ALMOST_FULL: "bg-amber-500",
  FULL: "bg-rose-500",
  CLOSED: "bg-rose-400",
  CANCELLED: "bg-slate-400",
};
export function SlotCard({
  slot,
  admin = false,
  weekdayOnly = false,
  locale = "tr",
}: {
  slot: GroupSlot;
  admin?: boolean;
  weekdayOnly?: boolean;
  /** Site language; the admin views stay Turkish. */
  locale?: Locale;
}) {
  const a = slot.availability;
  const L = (tr: string, en: string) => t(locale, tr, en);

  const body = (
    <>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {weekdayOnly ? lessonWeekday(slot.startsAt, locale) : lessonDate(slot.startsAt, locale)}
      </p>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
        {lessonTime(slot.startsAt, locale)}{" "}
        <span className="text-sm font-medium text-slate-500">
          ·{" "}
          {Math.round(
            (slot.endsAt.getTime() - slot.startsAt.getTime()) / 60000,
          )}{" "}
          {L("dk", "min")}
        </span>
      </p>
      <h3 className="mt-2 text-base font-medium text-slate-800">{slot.title}</h3>
      <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-blue-700">
        {L(`${groupExamLabel(slot.course.product)} dersi`, `${groupExamLabel(slot.course.product, "en")} lesson`)}
      </p>
      <p className="mt-1 text-sm text-slate-500">
        {slot.course.product.title}
        {slot.instructor ? ` · ${slot.instructor.name}` : ""}
      </p>
      <span
        className={`mt-4 self-start rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${tones[a.status]}`}
      >
        {locale === "en" ? STATUS_LABELS_EN[a.status] : STATUS_LABELS[a.status]}
      </span>
      <p className="mt-4 text-sm font-semibold">
        {a.actual
          ? L(`${a.actual} / ${a.capacity} öğrenci kayıtlı`, `${a.actual} / ${a.capacity} students enrolled`)
          : admin ? `Henüz kayıt yok · ${a.capacity} kişilik grup` : L(`En fazla ${a.capacity} kişilik grup`, `Group of up to ${a.capacity}`)}
      </p>
      {admin || a.actual > 0 ? <div
        role="progressbar"
        aria-label={L("Grup doluluğu", "Group fill")}
        aria-valuemin={0}
        aria-valuemax={a.capacity}
        aria-valuenow={a.actual}
        className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"
      >
        <div
          className={`h-full rounded-full ${bars[a.status]}`}
          style={{
            width: `${Math.min(100, (a.actual / a.capacity) * 100)}%`,
          }}
        />
      </div> : null}
      <p
        className={`mt-3 text-base font-medium ${a.status === "ALMOST_FULL" ? "text-amber-800" : "text-slate-700"}`}
      >
        {a.status === "CANCELLED"
          ? L("Bu ders iptal edildi", "This lesson was cancelled")
          : a.status === "CLOSED"
            ? L("Kayıt alınmıyor", "Not taking enrolments")
            : !a.remaining
              ? L("Boş yer kalmadı", "No places left")
              : a.actual
                ? L(`${a.status === "ALMOST_FULL" ? "Son " : ""}${a.remaining} yer kaldı`, `${a.status === "ALMOST_FULL" ? "Only " : ""}${a.remaining} ${a.remaining === 1 ? "place" : "places"} left`)
                : L("Kayıt açık", "Enrolment open")}
      </p>
    </>
  );

  if (admin) {
    return (
      <AdminSlotCardButton slotId={slot.id}>
        {body}
        <span className="primary-button mt-5 w-full justify-center">Dersi yönet</span>
      </AdminSlotCardButton>
    );
  }

  return (
    <article className="flex min-w-0 flex-col rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] p-6 shadow-[var(--shadow-sm)]">
      {body}
      <Link href={`/group-lessons/${slot.id}`} className="primary-button mt-5 w-full">
        {!a.canEnroll
          ? L("Başka saat seç", "Choose another time")
          : a.status === "ALMOST_FULL"
              ? L("Yerini ayır", "Save your place")
              : L("Gruba katıl", "Join the group")}
      </Link>
    </article>
  );
}
