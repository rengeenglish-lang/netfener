import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/server/auth/context";
import { teacherLessons, TEACHER_PLANS_HREF } from "@/server/services/coaching/prescriptions.service";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Öğrenci planları", "Student plans") };
}

const STATUS: Record<string, [string, string, string]> = {
  ACTIVE: ["Plan üzerinde çalışıyor", "Working on the plan", "bg-blue-100 text-blue-800"],
  QUEUED: ["Plan sırada", "Plan waiting", "bg-amber-100 text-amber-800"],
  COMPLETED: ["Planı tamamladı", "Plan completed", "bg-emerald-100 text-emerald-800"],
};

/** Teachers: after each live or group lesson, give each student a study plan from Netfener content. */
export default async function TeacherPlansPage({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  const user = await requireStaff();
  const [lessons, locale, { sent }] = await Promise.all([teacherLessons(user), getLocale(), searchParams]);
  const L = (tr: string, en: string) => t(locale, tr, en);
  const when = (d: Date) => d.toLocaleString(locale === "en" ? "en-GB" : "tr-TR", { timeZone: "Europe/Istanbul", dateStyle: "medium", timeStyle: "short" });
  return (
    <div>
      <p className="eyebrow">{L("Öğretmen", "Teacher")}</p>
      <h1 className="page-title">{L("Öğrenci planları", "Student plans")}</h1>
      <p className="page-copy">{L("Dersten sonra her öğrenciye, seçtiği sınava göre Netfener içeriğinden bir çalışma planı verin. Plan öğrencinin Koçluk planına eklenir. Öğrenci bir planı tamamlamadan (tüm görevleri işaretlemeden ya da “Planı tamamladım” demeden) yeni plan başlamaz; yeni plan sırada bekler.", "After a lesson, give each student a study plan from Netfener content for the exam they chose. It is added to the student's Koçluk plan. A new plan does not start until the student completes the current one (ticks every task or presses “I finished the plan”); until then it waits in the queue.")}</p>
      {sent ? (
        <p className="mt-6 rounded-xl bg-emerald-50 p-4 font-semibold text-emerald-800" role="status">
          {sent === "queued" ? L("Plan kaydedildi. Öğrenci şu anki planını tamamlayınca başlayacak.", "Plan saved. It starts when the student completes their current plan.") : L("Plan gönderildi ve öğrencinin Koçluk planına eklendi.", "Plan sent and added to the student's Koçluk plan.")}
        </p>
      ) : null}
      {!lessons.length ? (
        <p className="mt-8">{L("Son 60 günde başlamış bir dersiniz yok.", "You have no lessons that started in the last 60 days.")}</p>
      ) : (
        <div className="mt-8 space-y-5">
          {lessons.map((lesson) => (
            <section key={lesson.id} className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] p-5">
              <h2 className="text-lg font-bold">{lesson.title}</h2>
              <p className="text-sm text-[color:var(--muted)]">{when(lesson.startsAt)}{lesson.instructor ? ` · ${lesson.instructor}` : ""}</p>
              {!lesson.students.length ? (
                <p className="mt-3 text-sm">{L("Bu derste kayıtlı öğrenci yok.", "No students in this lesson.")}</p>
              ) : (
                <ul className="mt-3 divide-y divide-[color:var(--border)]">
                  {lesson.students.map((s) => (
                    <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <span className="font-semibold">{s.name}</span>
                      <span className="flex items-center gap-3">
                        {s.prescribed ? <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${STATUS[s.prescribed]?.[2] ?? ""}`}>{locale === "en" ? STATUS[s.prescribed]?.[1] : STATUS[s.prescribed]?.[0]}</span> : null}
                        <Link href={`${TEACHER_PLANS_HREF}/${lesson.id}/${s.id}`} className="primary-button text-sm">{s.prescribed ? L("Yeni plan ver", "Give another plan") : L("Plan ver", "Give a plan")}</Link>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
