import Link from "next/link";
import type { Metadata } from "next";
import { listQuestionsForAdmin } from "@/server/services/admin-diagnostic-questions.service";
import { deactivateDiagnosticQuestionAction, reactivateDiagnosticQuestionAction } from "@/app/actions/admin-diagnostic-questions";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Seviye Tespit Soruları", "Placement Questions") };
}

export default async function DiagnosticQuestionsPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const questions = await listQuestionsForAdmin();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow">{L("Seviye Tespit", "Placement test")}</p>
          <h1 className="page-title">{L("Sorular", "Questions")} ({questions.length})</h1>
        </div>
        <Link href="/admin/diagnostik/sorular/new" className="primary-button">{L("+ Yeni Soru", "+ New question")}</Link>
      </div>
      <div className="dashboard-panel mt-6 overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-[color:var(--border)] text-left text-xs font-bold uppercase text-[color:var(--muted)]">
              <th className="py-2">{L("Soru", "Question")}</th>
              <th className="py-2">{L("Konu", "Topic")}</th>
              <th className="py-2">{L("Tür", "Type")}</th>
              <th className="py-2">{L("Durum", "Status")}</th>
              <th className="py-2" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[color:var(--border)]">
            {questions.map((q) => (
              <tr key={q.id}>
                <td className="max-w-xs truncate py-3">
                  <Link href={`/admin/diagnostik/sorular/${q.id}`} className="font-semibold text-[color:var(--accent-strong)] hover:underline">
                    {q.prompt}
                  </Link>
                </td>
                <td className="py-3 text-xs font-semibold text-[color:var(--muted)]">{q.topic.name}</td>
                <td className="py-3 text-xs font-semibold text-[color:var(--muted)]">{q.questionType}</td>
                <td className="py-3 text-xs font-bold">{q.isActive ? <span className="text-[color:var(--success)]">{L("Aktif", "Active")}</span> : <span className="text-[color:var(--muted)]">{L("Pasif", "Inactive")}</span>}</td>
                <td className="py-3 text-right">
                  <form action={(q.isActive ? deactivateDiagnosticQuestionAction : reactivateDiagnosticQuestionAction).bind(null, q.id)}>
                    <button type="submit" className="text-xs font-bold text-[color:var(--danger)]">{q.isActive ? L("Pasifleştir", "Deactivate") : L("Aktifleştir", "Activate")}</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {questions.length === 0 ? <p className="py-6 text-center text-sm text-[color:var(--muted)]">{L("Henüz soru eklenmedi.", "No questions added yet.")}</p> : null}
      </div>
    </div>
  );
}
