"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { TEACHER_APPLICATIONS_ADMIN, TEACHER_APPLICATION_HREF, applyAsTeacher, decideTeacherApplication, teacherApplicationInput } from "@/server/services/teacher-applications.service";

/** An existing (student) account applies to become a teacher. */
export async function applyAsTeacherAction(formData: FormData) {
  const user = await getAuthContext();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(TEACHER_APPLICATION_HREF)}`);
  const input = teacherApplicationInput({ institution: formData.get("institution"), subjects: formData.getAll("subject"), other: formData.get("otherSubject"), note: formData.get("note") });
  if (!input) redirect(`${TEACHER_APPLICATION_HREF}?hata=1`);
  await applyAsTeacher(user.id, input);
  revalidatePath(TEACHER_APPLICATION_HREF);
  redirect(TEACHER_APPLICATION_HREF);
}

export async function decideTeacherApplicationAction(userId: string, approve: boolean) {
  const user = await getAuthContext();
  if (!user) redirect("/sign-in");
  await decideTeacherApplication(user, userId, approve);
  revalidatePath(TEACHER_APPLICATIONS_ADMIN);
}
