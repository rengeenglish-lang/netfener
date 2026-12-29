"use server";

import { revalidatePath } from "next/cache";
import { getAuthContext } from "@/server/auth/context";
import { getLocale, localizeMessage } from "@/lib/i18n-server";
import { RosterError, createStudentAccounts, resendStudentVerification, type RosterResult } from "@/server/services/ap-roster.service";
import { ApCourseError, enrollInCourses } from "@/server/services/ap-courses.service";
import { db } from "@/server/db";

/** On errors the list comes back so the form can show it again for fixing; on success it is cleared. */
export type RosterState = { done: boolean; results: RosterResult[]; errors: string[]; text?: string; defaultPassword?: string; subjectIds?: string[]; courseIds?: string[] };

/** "Add students": the passwords never come back to the page. */
export async function createStudentAccountsAction(_prev: RosterState, formData: FormData): Promise<RosterState> {
  const user = await getAuthContext();
  if (!user) return { done: true, results: [], errors: [await localizeMessage("Your session has ended; please sign in again.")] };
  const text = String(formData.get("roster") ?? "").slice(0, 200_000);
  const defaultPassword = String(formData.get("defaultPassword") ?? "");
  const subjectIds = formData.getAll("subjectId").map(String).filter(Boolean);
  const courseIds = formData.getAll("courseId").map(String).filter(Boolean);
  const keep = { text, defaultPassword, subjectIds, courseIds };
  try {
    const out = await createStudentAccounts(user, { text, defaultPassword, subjectIds, locale: await getLocale() });
    // New accounts, and listed students who already had one, join the ticked courses.
    if (courseIds.length && !out.errors.length) {
      const emails = out.results.filter((r) => r.status === "created" || r.status === "exists").map((r) => r.email);
      const students = await db.user.findMany({ where: { email: { in: emails }, role: "STUDENT" }, select: { id: true } });
      await enrollInCourses(user, courseIds, students.map((s) => s.id));
      revalidatePath("/admin/ap/kurslar", "layout");
    }
    revalidatePath("/admin/ap/ogrenciler");
    const errors = await Promise.all(out.errors.map((e) => localizeMessage(e)));
    return errors.length ? { done: true, ...out, errors, ...keep } : { done: true, ...out, subjectIds, courseIds };
  } catch (e) {
    return { done: true, results: [], errors: [await localizeMessage(e instanceof RosterError || e instanceof ApCourseError ? e.message : "Something went wrong. Please try again.")], ...keep };
  }
}

export type ResendState = { status: "idle" | "sent" | "verified" | "limited" | "failed" };

export async function resendStudentVerificationAction(studentId: string, _prev: ResendState): Promise<ResendState> {
  const user = await getAuthContext();
  if (!user) return { status: "failed" };
  try {
    return { status: await resendStudentVerification(user, studentId) };
  } catch {
    return { status: "failed" };
  }
}
