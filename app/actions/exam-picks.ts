"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { isInterestCode } from "@/lib/exam-interests";
import { addExam, examDashboardHref, replaceExam } from "@/server/services/exam-picks.service";

export type ExamAddResult =
  | { status: "signIn"; href: string }
  | { status: "one-exam"; current: string }
  | { status: "error"; message: string };

/** "Ekle" on a Sınavlar card: adds the exam and opens its dashboard, or explains the one-exam rule. */
export async function addExamAction(code: string): Promise<ExamAddResult> {
  const user = await getAuthContext();
  if (!user) return { status: "signIn", href: `/register?next=${encodeURIComponent("/exams")}` };
  if (!isInterestCode(code)) return { status: "error", message: "Sınav bulunamadı." };
  const decision = await addExam(user, code);
  if (decision.kind === "one-exam") return { status: "one-exam", current: decision.current };
  revalidatePath("/", "layout");
  redirect(examDashboardHref(code));
}

/** "Evet, değiştir": the learner's one exam becomes this one. */
export async function replaceExamAction(code: string): Promise<ExamAddResult> {
  const user = await getAuthContext();
  if (!user) return { status: "signIn", href: `/sign-in?next=${encodeURIComponent("/exams")}` };
  if (!isInterestCode(code)) return { status: "error", message: "Sınav bulunamadı." };
  await replaceExam(user.id, code);
  revalidatePath("/", "layout");
  redirect(examDashboardHref(code));
}
