import type { Metadata } from "next";
import Link from "next/link";
import { listSpeakingForStaff } from "@/server/services/ielts-speaking.service";
import { SpeakingStatus, speakingTestTitle } from "@/components/ielts/SpeakingSubmissionParts";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "IELTS Speaking Değerlendirmeleri", "IELTS Speaking Assessments") };
}

export default async function AdminSpeakingPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const submissions = await listSpeakingForStaff();
  const date = new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "medium", timeStyle: "short" });
  const waiting = submissions.filter((s) => s.status === "PENDING").length;

  return (
    <div>
      <p className="eyebrow">{L("Yönetim", "Admin")}</p>
      <h1 className="page-title">{L("IELTS Speaking değerlendirmeleri", "IELTS Speaking marking")}</h1>
      <p className="page-copy">{waiting ? L(`${waiting} gönderim değerlendirme bekliyor. En eskisi en üstte.`, `${waiting} submissions awaiting marking. Oldest first.`) : L("Bekleyen gönderim yok.", "No submissions waiting.")}</p>
      <div className="dashboard-panel mt-8 overflow-x-auto">
        <table className="dashboard-table">
          <thead>
            <tr><th>{L("Öğrenci", "Student")}</th><th>Test</th><th>{L("Gönderim", "Submitted")}</th><th>{L("Durum", "Status")}</th><th>Band</th><th></th></tr>
          </thead>
          <tbody>
            {submissions.map((s) => (
              <tr key={s.id}>
                <td>
                  <span className="font-bold text-[color:var(--foreground)]">{s.user.name}</span>
                  <span className="block text-xs text-[color:var(--muted)]">{s.user.email}</span>
                </td>
                <td>{speakingTestTitle(s.testId)}</td>
                <td>{date.format(s.submittedAt)}</td>
                <td><SpeakingStatus status={s.status} /></td>
                <td className="font-black">{s.overall?.toFixed(1) ?? "—"}</td>
                <td><Link href={`/admin/ielts-speaking/${s.id}`} className="ghost-button">{s.status === "REVIEWED" ? L("Görüntüle", "View") : L("Değerlendir", "Mark")}</Link></td>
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
