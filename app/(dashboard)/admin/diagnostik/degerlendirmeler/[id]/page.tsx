import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDiagnosticResponseForAdmin } from "@/server/services/admin-diagnostic-grading.service";
import { reviewDiagnosticResponseAction } from "@/app/actions/admin-diagnostic-grading";
import { ReviewSubmissionForm } from "@/components/admin/ReviewSubmissionForm";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Değerlendirme", "Assessment") };
}

type Props = { params: Promise<{ id: string }> };

export default async function AdminDiagnosticGradingDetailPage({ params }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { id } = await params;
  const response = await getDiagnosticResponseForAdmin(id);
  if (!response) notFound();

  return (
    <div>
      <p className="eyebrow">{L("Yönetim", "Admin")}</p>
      <h1 className="page-title">{response.question.topic.name}</h1>
      <p className="mt-1 text-sm text-[color:var(--muted)]">
        {response.attempt.user.name} · {response.question.examType?.name ?? "Genel"}
      </p>

      <div className="panel mt-6">
        <p className="eyebrow">Soru</p>
        {response.question.passageText ? (
          <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[color:var(--muted)]">{response.question.passageText}</p>
        ) : null}
        <p className="mt-3 whitespace-pre-wrap text-sm font-semibold leading-6 text-[color:var(--foreground)]">{response.question.prompt}</p>
      </div>

      <div className="panel mt-6">
        <p className="eyebrow">{L("Öğrenci Cevabı", "Student answer")}</p>
        <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[color:var(--foreground)]">{response.answerRaw || "(Cevap verilmedi)"}</p>
      </div>

      <ReviewSubmissionForm
        action={reviewDiagnosticResponseAction.bind(null, id)}
        existingFeedback={response.teacherFeedback}
        existingScore={response.score}
      />
    </div>
  );
}
