"use server";

import { revalidatePath } from "next/cache";
import { getAuthContext } from "@/server/auth/context";
import { RosterError, createStudentAccounts, resendStudentVerification, type RosterResult } from "@/server/services/ap-roster.service";

/** On errors the list comes back so the form can show it again for fixing; on success it is cleared. */
export type RosterState = { done: boolean; results: RosterResult[]; errors: string[]; text?: string; defaultPassword?: string; subjectIds?: string[] };

/** "Add students": the passwords never come back to the page. */
export async function createStudentAccountsAction(_prev: RosterState, formData: FormData): Promise<RosterState> {
  const user = await getAuthContext();
  if (!user) return { done: true, results: [], errors: ["Your session has ended; please sign in again."] };
  const text = String(formData.get("roster") ?? "").slice(0, 200_000);
  const defaultPassword = String(formData.get("defaultPassword") ?? "");
  const subjectIds = formData.getAll("subjectId").map(String).filter(Boolean);
  const keep = { text, defaultPassword, subjectIds };
  try {
    const out = await createStudentAccounts(user, { text, defaultPassword, subjectIds });
    revalidatePath("/admin/ap/ogrenciler");
    return out.errors.length ? { done: true, ...out, ...keep } : { done: true, ...out, subjectIds };
  } catch (e) {
    return { done: true, results: [], errors: [e instanceof RosterError ? e.message : "Something went wrong. Please try again."], ...keep };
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
