"use client";

import { useActionState } from "react";
import { requestPasswordResetAction, type ForgotPasswordState } from "@/app/actions/password-reset";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

const initialState: ForgotPasswordState = { status: "idle" };

export function ForgotPasswordForm() {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, formAction, pending] = useActionState(requestPasswordResetAction, initialState);
  if (state.status === "sent") {
    return (
      <div className="panel space-y-2 text-center" role="status">
        <p className="font-bold">{L("E-postanı kontrol et", "Check your email")}</p>
        <p className="text-sm text-slate-600">
          {L("Bu adresle kayıtlı bir hesap varsa şifre sıfırlama bağlantısı gönderdik. Bağlantı 1 saat geçerlidir. Birkaç dakika içinde gelmezse Spam klasörüne de bak.", "If an account exists with this address, we sent a password reset link. The link is valid for 1 hour. If it does not arrive in a few minutes, check your Spam folder too.")}
        </p>
      </div>
    );
  }
  return (
    <form action={formAction} className="panel space-y-4">
      <div>
        <label className="label" htmlFor="email">{L("E-posta", "Email")}</label>
        <input id="email" name="email" type="email" required autoComplete="email" className="auth-input" />
      </div>
      {state.status === "error" ? <p className="text-sm font-semibold text-[color:var(--danger)]">{state.message}</p> : null}
      <button type="submit" disabled={pending} className="primary-button w-full justify-center">
        {pending ? L("Gönderiliyor…", "Sending…") : L("Sıfırlama bağlantısı gönder", "Send the reset link")}
      </button>
    </form>
  );
}
