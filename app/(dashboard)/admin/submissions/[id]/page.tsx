import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getSubmissionForAdmin } from "@/server/services/submissions.service";
import { reviewSubmissionAction } from "@/app/actions/admin-submissions";
import { ReviewSubmissionForm } from "@/components/admin/ReviewSubmissionForm";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Değerlendirme", "Assessment") };
}

type Props = { params: Promise<{ id: string }> };

export default async function AdminSubmissionDetailPage({ params }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { id } = await params;
  const submission = await getSubmissionForAdmin(id);
  if (!submission) notFound();

  return (
    <div>
      <p className="eyebrow">{L("Yönetim", "Admin")}</p>
      <h1 className="page-title">{submission.title}</h1>
      <p className="mt-1 text-sm text-[color:var(--muted)]">
        {submission.enrollment.user.name} · {submission.enrollment.course.product.title}
      </p>

      <div className="panel mt-6">
        <p className="eyebrow">{L("Öğrenci Cevabı", "Student answer")}</p>
        <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[color:var(--foreground)]">{submission.studentAnswer}</p>
      </div>

      <ReviewSubmissionForm
        action={reviewSubmissionAction.bind(null, id)}
        existingFeedback={submission.teacherFeedback}
        existingScore={submission.score}
      />
    </div>
  );
}
