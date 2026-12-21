import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Clock3 } from "lucide-react";
import { apViewer, requireApStaff } from "@/server/auth/context";
import { listSubjects, myApSubjectIds } from "@/server/services/ap.service";
import { myCreatedStudents } from "@/server/services/ap-roster.service";
import { listCourses } from "@/server/services/ap-courses.service";
import { RosterForm } from "@/components/ap/RosterForm";
import { ResendStudentButton } from "@/components/ap/ResendStudentButton";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "AP öğrencileri", "AP students") };
}

/** Teachers create their students' accounts in bulk and follow who has verified their email. */
export default async function ApStudentsPage({ searchParams }: { searchParams: Promise<{ kurs?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await apViewer(await requireApStaff());
  const admin = user.role !== "TEACHER";
  const [all, mine, students, courses, { kurs }] = await Promise.all([listSubjects(), myApSubjectIds(user.id), myCreatedStudents(user), listCourses(user), searchParams]);
  const subjects = [...all.filter((s) => mine.includes(s.id)), ...all.filter((s) => !mine.includes(s.id))].map((s) => ({ id: s.id, name: s.name, mine: mine.includes(s.id) }));
  const waiting = students.filter((s) => !s.verified).length;
  return (
    <main lang={locale} className="space-y-6">
      <Link href="/admin/ap" className="text-sm font-bold underline">{L("← AP denemeleri", "← AP mocks")}</Link>
      <section className="dashboard-panel space-y-4">
        <div>
          <h1 className="page-title">{L("Öğrenci ekle", "Add students")}</h1>
          <p className="page-copy mt-1">{L("Tüm sınıfınızın hesaplarını bir kerede oluşturun. Şifreleri siz belirlersiniz; her öğrenci başlamadan önce kendi e-postasını doğrular.", "Create accounts for your whole class at once. You set the passwords; each student verifies their own email before they can start.")}</p>
        </div>
        <RosterForm subjects={subjects} courses={courses.map((c) => ({ id: c.id, name: c.name, subjectName: c.subjectName }))} courseId={kurs} />
      </section>

      <section className="dashboard-panel overflow-x-auto">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-black">{admin ? L("Öğretmenlerin oluşturduğu öğrenciler", "Students created by teachers") : L("Eklediğiniz öğrenciler", "Students you added")} ({students.length})</h2>
          {waiting ? <p className="text-sm font-semibold text-amber-800">{L(`${waiting} öğrenci henüz doğrulamadı: e-postayı açmalarını hatırlatın.`, `${waiting} not verified yet: remind them to open the email.`)}</p> : null}
        </div>
        {students.length ? (
          <table className="mt-3 w-full min-w-[720px] text-left text-sm">
            <thead className="text-xs text-[color:var(--muted)]"><tr><th className="py-2">{L("Öğrenci", "Student")}</th><th>{L("E-posta", "Email")}</th><th>{L("E-posta doğrulandı", "Email verified")}</th><th>{L("AP dersleri", "AP subjects")}</th><th>{L("Çözümler", "Attempts")}</th>{admin ? <th>{L("Öğretmen", "Teacher")}</th> : null}<th>{L("Eklendi", "Added")}</th></tr></thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id} className="border-t border-[color:var(--border)] align-top">
                  <td className="py-2.5 font-bold">{s.name}{s.isActive ? "" : L(" (pasif)", " (inactive)")}</td>
                  <td>{s.email}</td>
                  <td>{s.verified ? <span className="inline-flex items-center gap-1 font-semibold text-emerald-700"><CheckCircle2 size={14} aria-hidden="true" /> {L("Doğrulandı", "Verified")}</span> : <span className="flex flex-col gap-1"><span className="inline-flex items-center gap-1 font-semibold text-amber-800"><Clock3 size={14} aria-hidden="true" /> {L("Bekliyor", "Waiting")}</span><ResendStudentButton studentId={s.id} /></span>}</td>
                  <td>{s.subjects.join(", ") || "—"}</td>
                  <td>{s.attempts}</td>
                  {admin ? <td>{s.teacherName}</td> : null}
                  <td>{s.createdAt.toLocaleDateString(locale === "tr" ? "tr-TR" : "en-GB", { timeZone: "Europe/Istanbul" })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="mt-2 text-sm text-[color:var(--muted)]">{L("Henüz öğrenci yok. Sınıfınızı yukarıdan ekleyin.", "No students yet. Add your class above.")}</p>
        )}
      </section>
    </main>
  );
}
