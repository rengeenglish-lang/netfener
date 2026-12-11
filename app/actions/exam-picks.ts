"use server";
import { localizeMessage } from "@/lib/i18n-server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { isInterestCode } from "@/lib/exam-interests";
import { safeNextPath } from "@/lib/availability";
import { CHOOSE_PLAN_HREF, hasChosenPlan } from "@/server/services/plan-choice.service";
import { addExam, examDashboardHref, replaceExam } from "@/server/services/exam-picks.service";

export type ExamAddResult =
  | { status: "signIn"; href: string }
  /** Registered but no plan picked yet: send them to choose one. */
  | { status: "choosePlan"; href: string }
  | { status: "one-exam"; current: string }
  | { status: "error"; message: string };

/** "Ekle" on a Sınavlar card: adds the exam and opens its dashboard, or explains the one-exam rule. */
/** `open` (optional): where to go once added, e.g. that exam's deneme list; defaults to its dashboard. */
export async function addExamAction(code: string, open?: string): Promise<ExamAddResult> {
  const user = await getAuthContext();
  if (!user) return { status: "signIn", href: `/register?next=${encodeURIComponent("/exams")}` };
  if (!isInterestCode(code)) return { status: "error", message: await localizeMessage("Sınav bulunamadı.")};
  if (!(await hasChosenPlan(user))) return { status: "choosePlan", href: CHOOSE_PLAN_HREF };
  const decision = await addExam(user, code);
  if (decision.kind === "one-exam") return { status: "one-exam", current: decision.current };
  revalidatePath("/", "layout");
  redirect(safeNextPath(open) ?? examDashboardHref(code));
}

/** "Evet, değiştir": the learner's one exam becomes this one. */
export async function replaceExamAction(code: string, open?: string): Promise<ExamAddResult> {
  const user = await getAuthContext();
  if (!user) return { status: "signIn", href: `/sign-in?next=${encodeURIComponent("/exams")}` };
  if (!isInterestCode(code)) return { status: "error", message: await localizeMessage("Sınav bulunamadı.")};
  if (!(await hasChosenPlan(user))) return { status: "choosePlan", href: CHOOSE_PLAN_HREF };
  await replaceExam(user.id, code);
  revalidatePath("/", "layout");
  redirect(safeNextPath(open) ?? examDashboardHref(code));
}
