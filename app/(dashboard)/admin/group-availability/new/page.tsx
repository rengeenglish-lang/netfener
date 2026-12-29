import Link from "next/link";
import { db } from "@/server/db";
import { addDays, localDate, DEFAULT_CAPACITY } from "@/lib/availability";
import { AdminSlotForm } from "@/components/availability/AdminSlotForm";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
export default async function NewGroupSlotPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [courses, teachers] = await Promise.all([
    db.course.findMany({ include: { product: true } }),
    db.user.findMany({
      where: { role: { in: ["ADMIN", "TEACHER"] }, isActive: true },
      select: { id: true, name: true },
    }),
  ]);
  return (
    <>
      <Link href="/admin/group-availability" className="text-blue-700">
        ← {L("Grup uygunluğu", "Group availability")}
      </Link>
      <h1 className="page-title my-6">{L("Ders ekle", "Add a lesson")}</h1>
      {courses.length ? (
        <AdminSlotForm
          slot={{
            title: L("Grup dersi", "Group lesson"),
            courseId: courses[0].id,
            date: localDate(addDays(new Date(), 1)),
            time: "18:00",
            duration: 60,
            capacity: DEFAULT_CAPACITY,
            enrollmentOpen: true,
          }}
          courses={courses.map((c) => ({ id: c.id, title: c.product.title }))}
          teachers={teachers}
        />
      ) : (
        <p>{L("Önce Ürünler bölümünden bir ders paketi oluşturun.", "First create a lesson package under Products.")}</p>
      )}
    </>
  );
}
