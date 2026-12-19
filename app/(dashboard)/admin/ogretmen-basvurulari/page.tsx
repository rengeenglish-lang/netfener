import type { Metadata } from "next";
import { requireAdministrator } from "@/server/auth/context";
import { listTeacherApplications } from "@/server/services/teacher-applications.service";
import { decideTeacherApplicationAction } from "@/app/actions/teacher-applications";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Öğretmen başvuruları", "Teacher applications") };
}

const STATUS = { PENDING: ["Bekliyor", "Pending"], APPROVED: ["Onaylandı", "Approved"], REJECTED: ["Reddedildi", "Rejected"] } as const;

/** Admins approve or reject teacher sign-ups. Approving turns the account into a teacher account. */
export default async function TeacherApplicationsPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const admin = await requireAdministrator();
  const apps = await listTeacherApplications(admin);
  const pending = apps.filter((a) => a.status === "PENDING");
  return (
    <main className="space-y-6">
      <section className="dashboard-panel">
        <h1 className="page-title">{L("Öğretmen başvuruları", "Teacher applications")}</h1>
        <p className="page-copy mt-1">{L("Öğretmen olarak kaydolanlar burada. Onaylanan hesap öğretmen hesabına dönüşür: yönetim panelinin öğretmen bölümlerini (öğrenciler, mesajlar, AP denemeleri ve değerlendirme) görür. Kişiyi tanıdığından emin olmadan onaylama.", "People who signed up as teachers are listed here. An approved account becomes a teacher account and sees the teacher sections of the admin panel (students, messages, AP mocks and marking). Don’t approve anyone unless you are sure you know who they are.")}</p>
        <p className="mt-2 text-sm font-semibold">{L(`${pending.length} başvuru bekliyor.`, `${pending.length} waiting.`)}</p>
      </section>
      <section className="dashboard-panel overflow-x-auto">
        {apps.length ? (
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="text-xs text-[color:var(--muted)]"><tr><th className="py-2">{L("Başvuran", "Applicant")}</th><th>{L("Kurum", "Institution")}</th><th>{L("Dersler / sınavlar", "Subjects / exams")}</th><th>{L("Tarih", "Date")}</th><th>{L("Durum", "Status")}</th><th /></tr></thead>
            <tbody>
              {apps.map((a) => (
                <tr key={a.userId} className="border-t border-[color:var(--border)] align-top">
                  <td className="py-2.5">
                    <span className="font-bold">{a.user.name}</span>
                    <span className="block text-xs text-[color:var(--muted)]">{a.user.email}{a.user.emailVerifiedAt ? L(" · doğrulandı", " · verified") : L(" · e-posta doğrulanmadı", " · email not verified")}</span>
                    {a.user.phone ? <span className="block text-xs text-[color:var(--muted)]">{a.user.phone}</span> : null}
                    {a.note ? <span className="mt-1 block text-xs">{a.note}</span> : null}
                  </td>
                  <td className="py-2.5">{a.institution}</td>
                  <td className="py-2.5">{a.subjects}</td>
                  <td className="py-2.5">{a.createdAt.toLocaleDateString(intlLocale(locale), { timeZone: "Europe/Istanbul" })}</td>
                  <td className="py-2.5">{L(STATUS[a.status][0], STATUS[a.status][1])}</td>
                  <td className="py-2.5 text-right">
                    {a.status === "PENDING" ? (
                      <div className="flex justify-end gap-2">
                        <form action={decideTeacherApplicationAction.bind(null, a.userId, true)}><button type="submit" className="primary-button text-xs">{L("Onayla", "Approve")}</button></form>
                        <form action={decideTeacherApplicationAction.bind(null, a.userId, false)}><button type="submit" className="ghost-button text-xs">{L("Reddet", "Reject")}</button></form>
                      </div>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-sm text-[color:var(--muted)]">{L("Henüz öğretmen başvurusu yok.", "No teacher applications yet.")}</p>
        )}
      </section>
    </main>
  );
}
