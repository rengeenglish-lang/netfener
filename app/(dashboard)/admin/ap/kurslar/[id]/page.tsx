import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock3, UserPlus } from "lucide-react";
import { apViewer, requireApStaff } from "@/server/auth/context";
import { ApCourseError, courseDetail, studentsToAdd } from "@/server/services/ap-courses.service";
import { addPickedStudentsAction, deleteCourseAction, removeStudentAction, renameCourseAction } from "@/app/actions/ap-courses";
import { CourseAddByEmail } from "@/components/ap/CourseAddByEmail";
import { AssignExamForm } from "@/components/ap/AssignExamForm";
import { assignableMocks, assignmentsForCourse } from "@/server/services/ap-class-exams.service";
import { createAssignmentAction, setCourseMeetingAction } from "@/app/actions/ap-class-exams";
import { db } from "@/server/db";
import { FlashMessage } from "@/components/ap/ApNotice";
import { mockStatusLabel } from "@/lib/ap";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "AP kursu", "AP course") };
}

/** One course: its students and how each is doing, adding and removing students, the course's mocks. */
export default async function ApCoursePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; hata?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await apViewer(await requireApStaff());
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const course = await courseDetail(user, id).catch((e) => {
    if (e instanceof ApCourseError) notFound();
    throw e;
  });
  const [pickable, exams, mocks, meeting] = await Promise.all([
    studentsToAdd(user, id),
    assignmentsForCourse(user, id),
    assignableMocks(user, id),
    db.apCourse.findUnique({ where: { id }, select: { meetingUrl: true } }),
  ]);
  const when = (d: Date) => d.toLocaleString(locale === "tr" ? "tr-TR" : "en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Istanbul" });
  const stateLabel = { scheduled: L("Henüz açılmadı", "Not open yet"), waiting: L("Bekleme odası açık", "Lobby open"), open: L("Açık", "Open"), closed: L("Bitti", "Over") } as const;
  const date = (d: Date) => d.toLocaleDateString(locale === "tr" ? "tr-TR" : "en-GB", { timeZone: "Europe/Istanbul" });
  const waiting = course.students.reduce((n, s) => n + s.waiting, 0);
  return (
    <main lang={locale} className="space-y-6">
      <Link href="/admin/ap/kurslar" className="text-sm font-bold underline">{L("← AP kurslarım", "← My AP courses")}</Link>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-[color:var(--muted)]">{course.subjectName}{user.role !== "TEACHER" ? ` · ${course.teacherName}` : ""}</p>
          <h1 className="page-title">{course.name}</h1>
          <p className="page-copy mt-1">{L(`${course.students.length} öğrenci`, `${course.students.length} students`)}{waiting ? L(` · ${waiting} çözüm değerlendirme bekliyor`, ` · ${waiting} attempts waiting to be marked`) : ""}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {waiting ? <Link href="/admin/ap/degerlendirme" className="secondary-button">{L("Değerlendirme sırası", "Marking queue")}</Link> : null}
          <Link href={`/admin/ap/sonuclar?subject=${course.subjectId}`} className="ghost-button">{L("Sonuçlar", "Results")}</Link>
          <Link href="/admin/ap/yeni" className="ghost-button">{L("Yeni deneme", "New mock")}</Link>
        </div>
      </header>
      <FlashMessage ok={sp.ok} error={sp.hata} />

      <section className="dashboard-panel overflow-x-auto" aria-labelledby="students-title">
        <h2 id="students-title" className="text-lg font-black">{L("Öğrenciler", "Students")}</h2>
        {course.students.length ? (
          <table className="mt-3 w-full min-w-[760px] text-left text-sm">
            <thead className="text-xs text-[color:var(--muted)]">
              <tr><th className="py-2">{L("Öğrenci", "Student")}</th><th>{L("E-posta", "Email")}</th><th>{L("Doğrulama", "Verified")}</th><th>{L("Çözümler", "Attempts")}</th><th>{L("Bekleyen", "Waiting")}</th><th>{L("Ortalama", "Average")}</th><th>{L("Son etkinlik", "Last activity")}</th><th><span className="sr-only">{L("İşlem", "Action")}</span></th></tr>
            </thead>
            <tbody>
              {course.students.map((s) => (
                <tr key={s.id} className="border-t border-[color:var(--border)] align-top">
                  <td className="py-2.5 font-bold">{s.name}{s.active ? "" : L(" (pasif)", " (inactive)")}</td>
                  <td>{s.email}</td>
                  <td>{s.verified ? <span className="inline-flex items-center gap-1 font-semibold text-emerald-700"><CheckCircle2 size={14} aria-hidden="true" /> {L("Evet", "Yes")}</span> : <span className="inline-flex items-center gap-1 font-semibold text-amber-800"><Clock3 size={14} aria-hidden="true" /> {L("Bekliyor", "Waiting")}</span>}</td>
                  <td>{s.attempts}</td>
                  <td>{s.waiting || "—"}</td>
                  <td>{s.average !== null ? `${s.average}%` : "—"}</td>
                  <td>{s.lastActivity ? date(s.lastActivity) : "—"}</td>
                  <td>
                    <form action={removeStudentAction.bind(null, course.id, s.id)}>
                      <button type="submit" className="text-xs font-bold text-red-700 underline">{L("Kurstan çıkar", "Remove")}</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="mt-2 text-sm text-[color:var(--muted)]">{L("Bu kursta henüz öğrenci yok. Aşağıdan ekleyin.", "No students in this course yet. Add them below.")}</p>
        )}
        <p className="mt-3 text-xs text-[color:var(--muted)]">{L("Çözüm ve ortalamalar, bu dersteki kendi denemelerinizden gelir. Kurstan çıkarılan öğrencinin hesabı ve sonuçları silinmez.", "Attempts and averages come from your own mocks for this subject. Removing a student keeps their account and results.")}</p>
      </section>

      <section className="dashboard-panel space-y-4" aria-labelledby="add-title">
        <h2 id="add-title" className="flex items-center gap-2 text-lg font-black"><UserPlus size={18} aria-hidden="true" /> {L("Öğrenci ekle", "Add students")}</h2>
        {pickable.length ? (
          <form action={addPickedStudentsAction.bind(null, course.id)} className="space-y-2">
            <p className="text-sm font-bold">{L("Oluşturduğunuz öğrenciler arasından seçin", "Pick from the students you created")}</p>
            <div className="grid max-h-64 gap-1 overflow-y-auto rounded-lg border p-2 sm:grid-cols-2">
              {pickable.map((s) => (
                <label key={s.id} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="studentId" value={s.id} /> <span><b>{s.name}</b> <span className="text-[color:var(--muted)]">{s.email}</span></span>
                </label>
              ))}
            </div>
            <button type="submit" className="secondary-button">{L("Seçilenleri ekle", "Add the ticked students")}</button>
          </form>
        ) : null}
        <CourseAddByEmail courseId={course.id} />
        <p className="text-sm">
          {L("Sınıfınızın hesapları yok mu? ", "Your class has no accounts yet? ")}
          <Link href={`/admin/ap/ogrenciler?kurs=${course.id}`} className="font-bold underline">{L("Hesapları toplu oluşturun ve bu kursa ekleyin", "Create them in bulk and put them in this course")}</Link>
        </p>
      </section>

      <section id="class-exams" className="dashboard-panel space-y-5" aria-labelledby="class-exams-title">
        <div>
          <h2 id="class-exams-title" className="text-lg font-black">{L("Sınıf sınavları", "Class exams")}</h2>
          <p className="text-sm text-[color:var(--muted)]">{L("Bir denemeyi bu sınıfa sınav olarak verin: canlı (birlikte, sizin başlattığınız ve izlediğiniz) ya da son teslim tarihli. İkisinde de tam ekran, kopyala-yapıştır ve yazdırma engeli, filigran ve uyarılar açıktır.", "Give this class one of your mocks as an exam: live (together, started and watched by you) or with a deadline. Both use full screen, blocked copy/paste and printing, the watermark and warnings.")}</p>
        </div>
        {exams.length ? (
          <ul className="divide-y divide-[color:var(--border)] rounded-xl border">
            {exams.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div>
                  <p className="font-bold">{e.title} <span className="ml-1 rounded-full bg-[color:var(--canvas)] px-2 py-0.5 text-[11px] font-bold">{e.mode === "LIVE" ? L("Canlı", "Live") : L("Son teslimli", "Deadline")}</span></p>
                  <p className="text-xs text-[color:var(--muted)]">{stateLabel[e.state]}{e.dueAt ? ` · ${L("Son teslim", "Due")}: ${when(e.dueAt)}` : e.opensAt ? ` · ${L("Planlanan", "Planned")}: ${when(e.opensAt)}` : ""} · {L(`${e.started} başladı, ${e.submitted} gönderdi`, `${e.started} started, ${e.submitted} submitted`)}</p>
                </div>
                <Link href={`/admin/ap/kurslar/${course.id}/sinav/${e.id}`} className={e.mode === "LIVE" && e.state !== "closed" ? "primary-button" : "secondary-button"}>{e.mode === "LIVE" && e.state !== "closed" ? L("Canlı izleme", "Live monitor") : L("İzle / sonuçlar", "Monitor / results")}</Link>
              </li>
            ))}
          </ul>
        ) : null}
        <details className="rounded-xl border p-3" open={!exams.length}>
          <summary className="cursor-pointer font-black">{L("+ Bu sınıfa sınav ver", "+ Give this class an exam")}</summary>
          <div className="mt-3"><AssignExamForm action={createAssignmentAction.bind(null, course.id)} mocks={mocks} hasClassLink={Boolean(meeting?.meetingUrl)} /></div>
        </details>
        <form action={setCourseMeetingAction.bind(null, course.id)} className="flex flex-wrap items-end gap-2 rounded-xl bg-[color:var(--canvas)] p-3">
          <label className="block min-w-[260px] flex-1 text-sm font-bold">
            {L("Sınıfın görüntülü görüşme bağlantısı (Zoom, Jitsi Meet…)", "Class video call link (Zoom, Jitsi Meet…)")}
            <input name="meetingUrl" type="url" defaultValue={meeting?.meetingUrl ?? ""} placeholder="https://zoom.us/j/… · https://meet.jit.si/…" className="mt-1 w-full rounded-lg border px-3 py-2 font-normal" />
            <span className="mt-1 block text-xs font-normal text-[color:var(--muted)]">{L("Canlı sınavlarda kullanılır. Öğrenciler bağlantıyı görmez; yalnızca “Sınav odasına katıl” düğmesi görürler.", "Used for live exams. Students never see the link, only a “Join exam room” button.")}</span>
          </label>
          <button type="submit" className="secondary-button">{L("Kaydet", "Save")}</button>
        </form>
      </section>

      <section className="dashboard-panel" aria-labelledby="mocks-title">
        <h2 id="mocks-title" className="text-lg font-black">{L("Bu dersteki denemeleriniz", "Your mocks for this subject")}</h2>
        {course.mocks.length ? (
          <ul className="mt-2 space-y-1 text-sm">
            {course.mocks.map((m) => (
              <li key={m.id}><Link href={`/admin/ap/${m.id}`} className="font-bold underline">{m.title}</Link> <span className="text-[color:var(--muted)]">· {mockStatusLabel(locale, m.status)}</span></li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-[color:var(--muted)]">{L("Bu derste henüz denemeniz yok.", "You have no mocks for this subject yet.")} <Link href="/admin/ap/yeni" className="font-bold underline">{L("Deneme oluşturun", "Create one")}</Link></p>
        )}
      </section>

      <section className="dashboard-panel grid gap-4 sm:grid-cols-2" aria-label={L("Kurs ayarları", "Course settings")}>
        <form action={renameCourseAction.bind(null, course.id)} className="flex flex-wrap items-end gap-2">
          <label className="block flex-1 text-sm font-bold">
            {L("Kurs adı", "Course name")}
            <input name="name" defaultValue={course.name} maxLength={80} required className="mt-1 w-full rounded-lg border px-3 py-2 font-normal" />
          </label>
          <button type="submit" className="secondary-button">{L("Kaydet", "Save")}</button>
        </form>
        <form action={deleteCourseAction.bind(null, course.id)} className="flex flex-col items-start justify-end gap-1">
          <button type="submit" className="text-sm font-bold text-red-700 underline">{L("Kursu sil", "Delete course")}</button>
          <span className="text-xs text-[color:var(--muted)]">{L("Yalnızca sınıf listesi silinir; öğrenciler, denemeler ve sonuçlar kalır.", "Only the class list goes; students, mocks and results stay.")}</span>
        </form>
      </section>
    </main>
  );
}
