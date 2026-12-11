import Link from "next/link";
import type { Metadata } from "next";
import { listPendingDiagnosticResponses } from "@/server/services/admin-diagnostic-grading.service";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Seviye Tespit Değerlendirmeleri", "Placement Assessments") };
}

const TYPE_LABEL: Record<string, string> = { WRITING_TASK: "Yazma", SPEAKING_TASK: "Konuşma" };
const TYPE_LABEL_EN: Record<string, string> = { WRITING_TASK: "Writing", SPEAKING_TASK: "Speaking" };

export default async function AdminDiagnosticGradingPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const responses = await listPendingDiagnosticResponses();

  return (
    <div>
      <p className="eyebrow">{L("Yönetim", "Admin")}</p>
      <h1 className="page-title">{L("Seviye Tespit Değerlendirmeleri", "Placement marking")}</h1>
      <p className="page-copy">{L("Yazma ve konuşma sorularına verilen serbest metin cevapları burada değerlendirilir.", "Free-text answers to writing and speaking questions are marked here.")}</p>
      <div className="dashboard-panel mt-8 overflow-x-auto">
        <table className="dashboard-table">
          <thead>
            <tr><th>{L("Öğrenci", "Student")}</th><th>{L("Sınav", "Exam")}</th><th>{L("Tür", "Type")}</th><th>{L("Konu", "Topic")}</th><th>{L("Gönderim", "Submitted")}</th><th>{L("Durum", "Status")}</th><th></th></tr>
          </thead>
          <tbody>
            {responses.map((response) => (
              <tr key={response.id}>
                <td className="font-bold text-[color:var(--foreground)]">{response.attempt.user.name}</td>
                <td>{response.question.examType?.name ?? "—"}</td>
                <td>{(locale === "en" ? TYPE_LABEL_EN : TYPE_LABEL)[response.question.questionType] ?? response.question.questionType}</td>
                <td className="max-w-xs">{response.question.topic.name}</td>
                <td>{new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium" }).format(response.answeredAt)}</td>
                <td>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${response.gradingStatus === "REVIEWED" ? "bg-[color:var(--success-soft)] text-[color:var(--success)]" : "bg-[color:var(--accent-soft)] text-[color:var(--accent-strong)]"}`}>
                    {response.gradingStatus === "REVIEWED" ? L("Değerlendirildi", "Marked") : L("Beklemede", "Pending")}
                  </span>
                </td>
                <td><Link href={`/admin/diagnostik/degerlendirmeler/${response.id}`} className="ghost-button">{response.gradingStatus === "REVIEWED" ? L("Görüntüle", "View") : L("Değerlendir", "Mark")}</Link></td>
              </tr>
            ))}
            {responses.length === 0 ? (
              <tr><td colSpan={7} className="py-8 text-center text-slate-400">{L("Henüz gönderim yok.", "No submissions yet.")}</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
