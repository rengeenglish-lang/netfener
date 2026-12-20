import { isAdmin } from "@/lib/roles";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { myTeacherApplication, pickedSubjects } from "@/server/services/teacher-applications.service";
import { listSubjects } from "@/server/services/ap.service";
import { teacherSubjectGroups } from "@/lib/teacher-subjects";
import { SubjectPicker } from "@/components/auth/SubjectPicker";
import { applyAsTeacherAction } from "@/app/actions/teacher-applications";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Öğretmen başvurusu", "Teacher application") };
}

/** The applicant's view: the application's status, or the form to apply from an existing account. */
export default async function TeacherApplicationPage({ searchParams }: { searchParams: Promise<{ hata?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  if (user.role === "TEACHER" || isAdmin(user.role)) redirect("/admin/ap");
  const [{ hata }, app, ap] = await Promise.all([searchParams, myTeacherApplication(user.id), listSubjects()]);
  const groups = teacherSubjectGroups(ap.map((s) => s.name));
  return (
    <main className="mx-auto max-w-2xl space-y-6">
      <section className="dashboard-panel">
        <p className="eyebrow">{L("Öğretmen hesabı", "Teacher account")}</p>
        <h1 className="page-title mt-2">{L("Öğretmen başvurusu", "Teacher application")}</h1>
        {app?.status === "PENDING" ? (
          <>
            <p className="mt-3 rounded-xl bg-sky-50 px-4 py-3 text-sm text-sky-900">{L("Başvurun inceleniyor. Bir yönetici onaylayınca bildirim alırsın ve öğretmen paneli (AP denemeleri, değerlendirme, raporlar) açılır.", "Your application is being reviewed. When an admin approves it you'll be notified and the teacher panel (AP mocks, marking, reports) opens.")}</p>
            <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-[10rem_1fr]">
              <dt className="font-bold">{L("Kurum", "Institution")}</dt><dd>{app.institution}</dd>
              <dt className="font-bold">{L("Dersler / sınavlar", "Subjects / exams")}</dt><dd>{app.subjects}</dd>
              {app.note ? <><dt className="font-bold">{L("Not", "Note")}</dt><dd>{app.note}</dd></> : null}
            </dl>
            <p className="mt-4 text-sm text-[color:var(--muted)]">{L("Bu sırada hesabını öğrenci olarak kullanabilirsin.", "Meanwhile you can use your account as a student.")} <Link href="/dashboard" className="font-bold underline">{L("Panele git", "Go to the panel")}</Link></p>
          </>
        ) : (
          <>
            {app?.status === "REJECTED" ? <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">{L("Önceki başvurun onaylanmadı. Bilgilerini güncelleyip yeniden başvurabilirsin.", "Your previous application wasn't approved. You can update your details and apply again.")}</p> : null}
            <p className="page-copy mt-2">{L("Öğretmen hesabıyla AP denemeleri yazar, öğrencilerinin denemelerini değerlendirir ve raporlarını görürsün. Öğretmenler öğrenci bilgilerini gördüğü için hesaplar yönetici onayıyla açılır.", "With a teacher account you write AP mocks, mark your students' mocks and see their reports. Because teachers see student information, accounts are opened with admin approval.")}</p>
            {hata ? <p role="alert" className="mt-3 text-sm font-semibold text-red-700">{L("Kurumunu yaz ve öğrettiğin en az bir ders veya sınavı seç.", "Enter your institution and choose at least one subject or exam you teach.")}</p> : null}
            <form action={applyAsTeacherAction} className="mt-4 space-y-3">
              <label className="block text-sm font-bold">{L("Okul veya kurum", "School or institution")}<input name="institution" required maxLength={160} defaultValue={app?.institution} className="auth-input mt-1 font-normal" /></label>
              <div className="text-sm font-bold">
                <label htmlFor="subjects">{L("Öğrettiğin dersler veya sınavlar", "Subjects or exams you teach")}</label>
                <div className="mt-1 font-normal"><SubjectPicker groups={groups} defaultSelected={app ? pickedSubjects(app.subjects) : []} /></div>
              </div>
              <label className="block text-sm font-bold">{L("Diğer (listede yoksa, opsiyonel)", "Other (if not listed, optional)")}<input name="otherSubject" maxLength={200} className="auth-input mt-1 font-normal" /></label>
              <label className="block text-sm font-bold">{L("Not (opsiyonel)", "Note (optional)")}<textarea name="note" rows={2} maxLength={1000} defaultValue={app?.note ?? ""} className="auth-input mt-1 font-normal" /></label>
              <button type="submit" className="primary-button">{L("Başvur", "Apply")}</button>
            </form>
          </>
        )}
      </section>
    </main>
  );
}
