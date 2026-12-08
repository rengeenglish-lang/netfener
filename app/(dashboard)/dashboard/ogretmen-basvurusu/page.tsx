import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { myTeacherApplication } from "@/server/services/teacher-applications.service";
import { applyAsTeacherAction } from "@/app/actions/teacher-applications";

export const metadata: Metadata = { title: "Öğretmen başvurusu" };

/** The applicant's view: the application's status, or the form to apply from an existing account. */
export default async function TeacherApplicationPage({ searchParams }: { searchParams: Promise<{ hata?: string }> }) {
  const user = await getAuthContext();
  if (!user) return null;
  if (user.role === "TEACHER" || user.role === "ADMIN" || user.role === "SUPER_ADMIN") redirect("/admin/ap");
  const [{ hata }, app] = await Promise.all([searchParams, myTeacherApplication(user.id)]);
  return (
    <main className="mx-auto max-w-2xl space-y-6">
      <section className="dashboard-panel">
        <p className="eyebrow">Öğretmen hesabı</p>
        <h1 className="page-title mt-2">Öğretmen başvurusu</h1>
        {app?.status === "PENDING" ? (
          <>
            <p className="mt-3 rounded-xl bg-sky-50 px-4 py-3 text-sm text-sky-900">Başvurun inceleniyor. Bir yönetici onaylayınca bildirim alırsın ve öğretmen paneli (AP denemeleri, değerlendirme, raporlar) açılır.</p>
            <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-[10rem_1fr]">
              <dt className="font-bold">Kurum</dt><dd>{app.institution}</dd>
              <dt className="font-bold">Dersler / sınavlar</dt><dd>{app.subjects}</dd>
              {app.note ? <><dt className="font-bold">Not</dt><dd>{app.note}</dd></> : null}
            </dl>
            <p className="mt-4 text-sm text-[color:var(--muted)]">Bu sırada hesabını öğrenci olarak kullanabilirsin. <Link href="/dashboard" className="font-bold underline">Panele git</Link></p>
          </>
        ) : (
          <>
            {app?.status === "REJECTED" ? <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">Önceki başvurun onaylanmadı. Bilgilerini güncelleyip yeniden başvurabilirsin.</p> : null}
            <p className="page-copy mt-2">Öğretmen hesabıyla AP denemeleri yazar, öğrencilerinin denemelerini değerlendirir ve raporlarını görürsün. Öğretmenler öğrenci bilgilerini gördüğü için hesaplar yönetici onayıyla açılır.</p>
            {hata ? <p role="alert" className="mt-3 text-sm font-semibold text-red-700">Kurumunu ve öğrettiğin ders veya sınavları yaz.</p> : null}
            <form action={applyAsTeacherAction} className="mt-4 space-y-3">
              <label className="block text-sm font-bold">Okul veya kurum<input name="institution" required maxLength={160} defaultValue={app?.institution} className="auth-input mt-1 font-normal" /></label>
              <label className="block text-sm font-bold">Öğrettiğin dersler veya sınavlar<input name="subjects" required maxLength={300} defaultValue={app?.subjects} placeholder="Örn. AP Computer Science Principles, IELTS" className="auth-input mt-1 font-normal" /></label>
              <label className="block text-sm font-bold">Not (opsiyonel)<textarea name="note" rows={2} maxLength={1000} defaultValue={app?.note ?? ""} className="auth-input mt-1 font-normal" /></label>
              <button type="submit" className="primary-button">Başvur</button>
            </form>
          </>
        )}
      </section>
    </main>
  );
}
