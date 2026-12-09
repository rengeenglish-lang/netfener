import type { Metadata } from "next";
import { forbidden, notFound } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { mockForTeacherPreview } from "@/server/services/ap.service";
import { ApPreview } from "@/components/ap/ApPreview";
import { ExamScreen } from "@/components/exam/ExamScreen";

export const metadata: Metadata = { title: "Try mock", robots: { index: false } };

/** The mock's owner (or an admin) takes it in the exam tool as a student would; nothing is saved. */
export default async function TryMockPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getAuthContext();
  if (!user) notFound();
  if (user.role === "STUDENT") forbidden();
  const exam = await mockForTeacherPreview(user, id).catch(() => null);
  if (!exam || !exam.questions.some((q) => q.length)) notFound();
  return (
    <ExamScreen lang="en">
      <ApPreview exam={exam} doneHref={`/admin/ap/${id}?ok=${encodeURIComponent("Preview finished. Nothing was saved.")}`} label="Teacher preview: this is how students see this mock. Nothing is saved or marked." />
    </ExamScreen>
  );
}
