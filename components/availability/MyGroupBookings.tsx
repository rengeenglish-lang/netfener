import Link from "next/link";
import { cookies } from "next/headers";
import { db } from "@/server/db";
import { lessonDate, lessonTime } from "@/lib/availability";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
/** `showBookings: false` keeps only the "return to the slot you picked" banner (Canlı Derslerim lists bookings per group itself). */
export async function MyGroupBookings({ userId, showBookings = true }: { userId: string; showBookings?: boolean }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const selected = (await cookies()).get("selected-group-slot")?.value;
  const bookings = await db.groupLessonEnrollment.findMany({
    where: {
      studentId: userId,
      status: "ACTIVE",
      slot: { endsAt: { gte: new Date() } },
    },
    include: { slot: true },
    orderBy: { slot: { startsAt: "asc" } },
  });
  return (
    <section className="mb-6 space-y-3">
      {selected && /^[a-zA-Z0-9_-]+$/.test(selected) && (
        <Link
          href={`/group-lessons/${selected}`}
          className="block rounded-xl bg-blue-50 p-4 font-bold text-blue-800"
        >
          {L("Seçtiğiniz grup dersine dönün ve kaydınızı tamamlayın →", "Go back to your chosen group lesson and complete your booking →")}
        </Link>
      )}
      {showBookings && !!bookings.length && (
        <>
          <h2 className="text-xl font-bold">{L("Grup dersi rezervasyonlarım", "My group lesson bookings")}</h2>
          {bookings.map(({ slot }) => (
            <Link
              className="block rounded-xl border bg-white p-4"
              key={slot.id}
              href={`/group-lessons/${slot.id}`}
            >
              <span className="font-bold">
                {lessonDate(slot.startsAt)} · {lessonTime(slot.startsAt)}
              </span>{" "}
              — {slot.title}
              {slot.cancelled && (
                <span className="ml-2 font-bold text-red-700">
                  {L("İptal edildi", "Cancelled")}
                </span>
              )}
            </Link>
          ))}
        </>
      )}
    </section>
  );
}
