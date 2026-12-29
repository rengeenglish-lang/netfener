"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import { getAuthContext } from "@/server/auth/context";
import { localizeMessage } from "@/lib/i18n-server";
import { completeFirstLogin } from "@/server/services/school-roster.service";
import { studentLandingPath } from "@/server/services/exam-subsite.service";

export type FirstLoginState = { status: "idle" | "error"; message?: string };

/** Sets the student's own password and email, then signs them in again with them (a fresh session). */
export async function firstLoginAction(_prev: FirstLoginState, formData: FormData): Promise<FirstLoginState> {
  const user = await getAuthContext();
  if (!user) return { status: "error", message: await localizeMessage("Önce giriş yapın.") };
  const password = String(formData.get("password") ?? "");
  let email: string;
  try {
    ({ email } = await completeFirstLogin(user.id, { email: String(formData.get("email") ?? ""), password, confirm: String(formData.get("confirm") ?? "") }));
  } catch (e) {
    return { status: "error", message: await localizeMessage(e instanceof Error ? e.message : "Bir hata oluştu.") };
  }
  try {
    await signIn("credentials", { email, password, redirectTo: await studentLandingPath(user.id) });
  } catch (e) {
    if (e instanceof AuthError) return { status: "error", message: await localizeMessage("Şifren kaydedildi. Yeni e-posta adresin ve şifrenle giriş yap.") };
    throw e;
  }
  return { status: "idle" };
}
