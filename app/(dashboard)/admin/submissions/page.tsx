import Link from "next/link";
import type { Metadata } from "next";
import { listSubmissionsForAdmin } from "@/server/services/submissions.service";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Değerlendirmeler", "Assessments") };
}

export default async function AdminSubmissionsPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const submissions = await listSubmissionsForAdmin();

  return (
    <div>
      <p className="eyebrow">{L("Yönetim", "Admin")}</p>
      <h1 className="page-title">{L("Deneme Sınavı Değerlendirmeleri", "Mock exam marking")}</h1>
      <div className="dashboard-panel mt-8 overflow-x-auto">
        <table className="dashboard-table">
          <thead>
            <tr><th>{L("Öğrenci", "Student")}</th><th>{L("Kurs", "Course")}</th><th>{L("Başlık", "Title")}</th><th>{L("Gönderim", "Submitted")}</th><th>{L("Durum", "Status")}</th><th></th></tr>
          </thead>
          <tbody>
            {submissions.map((submission) => (
              <tr key={submission.id}>
                <td className="font-bold text-[color:var(--foreground)]">{submission.enrollment.user.name}</td>
                <td className="max-w-xs">{submission.enrollment.course.product.title}</td>
                <td className="max-w-xs">{submission.title}</td>
                <td>{new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "medium" }).format(submission.submittedAt)}</td>
                <td>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${submission.status === "REVIEWED" ? "bg-[color:var(--success-soft)] text-[color:var(--success)]" : "bg-[color:var(--accent-soft)] text-[color:var(--accent-strong)]"}`}>
                    {submission.status === "REVIEWED" ? L("Değerlendirildi", "Marked") : L("Beklemede", "Pending")}
                  </span>
                </td>
                <td><Link href={`/admin/submissions/${submission.id}`} className="ghost-button">{submission.status === "REVIEWED" ? L("Görüntüle", "View") : L("Değerlendir", "Mark")}</Link></td>
              </tr>
            ))}
            {submissions.length === 0 ? (
              <tr><td colSpan={6} className="py-8 text-center text-slate-400">{L("Henüz gönderim yok.", "No submissions yet.")}</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
