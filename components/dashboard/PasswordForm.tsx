"use client";

import { useActionState } from "react";
import { changePasswordAction, type ProfileFormState } from "@/app/actions/profile";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

const initialState: ProfileFormState = { status: "idle" };

export function PasswordForm() {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, formAction, pending] = useActionState(changePasswordAction, initialState);

  return (
    <form action={formAction} className="dashboard-panel space-y-4">
      <div>
        <h2 className="section-title text-lg">{L("Oturum Ayarları", "Sign-in settings")}</h2>
      </div>
      <div>
        <label className="label" htmlFor="currentPassword">{L("Mevcut Şifreniz", "Current password")}</label>
        <input id="currentPassword" name="currentPassword" type="password" required className="auth-input" />
      </div>
      <div>
        <label className="label" htmlFor="newPassword">{L("Yeni Şifre", "New password")}</label>
        <input id="newPassword" name="newPassword" type="password" required minLength={8} className="auth-input" />
      </div>
      <div>
        <label className="label" htmlFor="confirmPassword">{L("Yeni Şifre (Tekrar)", "New password (again)")}</label>
        <input id="confirmPassword" name="confirmPassword" type="password" required minLength={8} className="auth-input" />
      </div>

      {state.status === "error" ? <p className="text-sm font-semibold text-[color:var(--danger)]">{state.message}</p> : null}
      {state.status === "success" ? <p className="text-sm font-semibold text-[color:var(--success)]">{state.message}</p> : null}

      <button type="submit" disabled={pending} className="primary-button w-full justify-center">
        {pending ? "Kaydediliyor…" : "Kaydet →"}
      </button>
    </form>
  );
}
