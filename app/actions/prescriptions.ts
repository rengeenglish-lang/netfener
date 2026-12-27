"use server";

import { revalidatePath } from "next/cache";
import { forbidden, redirect } from "next/navigation";
import { isStaffRole } from "@/lib/roles";
import { getAuthContext } from "@/server/auth/context";
import { completeTask, reopenTask } from "@/server/services/coaching/plan.service";
import { createPrescription, finishPrescription, STUDENT_PLAN_HREF, TEACHER_PLANS_HREF } from "@/server/services/coaching/prescriptions.service";

/** Teacher: gives the plan picked on the form. Viewing-as (read-only) gets no user, so nothing is sent. */
export async function givePrescriptionAction(formData: FormData) {
  const user = await getAuthContext();
  if (!user) redirect("/sign-in");
  if (!isStaffRole(user.role)) forbidden();
  const sessionId = String(formData.get("sessionId") ?? "");
  const studentId = String(formData.get("studentId") ?? "");
  const itemKeys = formData.getAll("item").map(String);
  const note = String(formData.get("note") ?? "");
  const result = await createPrescription(user, { sessionId, studentId, itemKeys, note });
  const back = `${TEACHER_PLANS_HREF}/${encodeURIComponent(sessionId)}/${encodeURIComponent(studentId)}`;
  if (!result.ok) redirect(`${back}?error=${result.error}`);
  revalidatePath(TEACHER_PLANS_HREF, "layout");
  redirect(`${TEACHER_PLANS_HREF}?sent=${result.queued ? "queued" : "active"}`);
}

async function student() {
  const user = await getAuthContext();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(STUDENT_PLAN_HREF)}`);
  return user;
}

function touch() {
  revalidatePath(STUDENT_PLAN_HREF);
  revalidatePath("/dashboard/kocluk", "layout");
}

export async function tickPlanTaskAction(formData: FormData) {
  const user = await student();
  const taskId = String(formData.get("taskId") ?? "");
  if (formData.get("done") === "1") await completeTask(user.id, taskId);
  else await reopenTask(user.id, taskId);
  touch();
}

export async function finishPlanAction(formData: FormData) {
  const user = await student();
  await finishPrescription(user.id, String(formData.get("prescriptionId") ?? ""));
  touch();
}
