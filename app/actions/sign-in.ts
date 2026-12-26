"use server";
import { isAdmin } from "@/lib/roles";
import { localizeMessage } from "@/lib/i18n-server";

import { safeNextPath } from "@/lib/availability";
import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import { db } from "@/server/db";
import { expandLogin } from "@/lib/school-roster";
import { staffLandingPath, studentLandingPath } from "@/server/services/exam-subsite.service";

export type SignInFormState = { status: "idle" | "error"; message?: string };

/** Sign-in with a code from the Super Admin (code accounts have no email or password). */
export async function signInWithCodeAction(_prev: SignInFormState, formData: FormData): Promise<SignInFormState> {
  try {
    const { accountForLoginCode } = await import("@/server/services/code-accounts.service");
    const user = await accountForLoginCode(formData.get("code"));
    if (!user) return { status: "error", message: await localizeMessage("Bu kod geçerli değil. Kodu kontrol edin ya da yöneticinize sorun.") };
    const row = await db.user.findUnique({ where: { id: user.id }, select: { id: true, role: true } });
    const isStaff = row?.role === "TEACHER" || row?.role === "AP_ADMIN" || isAdmin(row?.role);
    const landing = row && isStaff ? await staffLandingPath(row) : await studentLandingPath(user.id);
    await signIn("login-code", { code: formData.get("code"), redirectTo: safeNextPath(formData.get("next")) ?? landing });
    return { status: "idle" };
  } catch (error) {
    if (error instanceof AuthError) return { status: "error", message: await localizeMessage("Bu kod geçerli değil. Kodu kontrol edin ya da yöneticinize sorun.") };
    throw error;
  }
}

export async function signInAction(_prev: SignInFormState, formData: FormData): Promise<SignInFormState> {
  const email = expandLogin(String(formData.get("email") ?? ""));
  try {
    const user = email ? await db.user.findUnique({ where: { email }, select: { id: true, role: true, mustChangePassword: true } }) : null;
    const isStaff = user?.role === "TEACHER" || user?.role === "AP_ADMIN" || isAdmin(user?.role);
    // Students land in their own exam's subsite (exam-first); staff in the admin panel (AP teachers in their AP area).
    const landing = user && isStaff ? await staffLandingPath(user) : user ? await studentLandingPath(user.id) : "/dashboard";
    await signIn("credentials", {
      email,
      password: formData.get("password"),
      redirectTo: user?.mustChangePassword ? "/hesap/ilk-sifre" : safeNextPath(formData.get("next")) ?? landing,
    });
    return { status: "idle" };
  } catch (error) {
    if (error instanceof AuthError) return { status: "error", message: await localizeMessage("E-posta veya şifre hatalı. Daha önce Google ile giriş yaptıysanız “Google ile giriş yap” düğmesini kullanın.")};
    throw error;
  }
}
