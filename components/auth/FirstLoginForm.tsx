"use client";

import { useActionState } from "react";
import { firstLoginAction, type FirstLoginState } from "@/app/actions/first-login";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";

const initial: FirstLoginState = { status: "idle" };

/** First sign-in with a password from the teacher: choose your own password and give your email. */
export function FirstLoginForm({ name }: { name: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(firstLoginAction, initial);
  return (
    <form action={action} className="panel space-y-4">
      <p className="text-sm text-[color:var(--muted)]">
        {L(`Hoş geldin ${name}! Öğretmeninin verdiği ilk şifre yalnızca bir kez kullanılır. Devam etmek için kendi şifreni ve kendi e-posta adresini yaz. Bundan sonra bu e-posta adresiyle giriş yapacaksın.`, `Welcome ${name}! The first password from your teacher works only once. To continue, choose your own password and give your own email address. From now on you sign in with this email.`)}
      </p>
      <div>
        <label className="label" htmlFor="email">{L("E-posta adresin", "Your email address")}</label>
        <input id="email" name="email" type="email" required autoComplete="email" className="auth-input" />
      </div>
      <div>
        <label className="label" htmlFor="password">{L("Yeni şifre (en az 8 karakter)", "New password (at least 8 characters)")}</label>
        <input id="password" name="password" type="password" required minLength={8} maxLength={128} autoComplete="new-password" className="auth-input" />
      </div>
      <div>
        <label className="label" htmlFor="confirm">{L("Yeni şifre (tekrar)", "New password (again)")}</label>
        <input id="confirm" name="confirm" type="password" required minLength={8} maxLength={128} autoComplete="new-password" className="auth-input" />
      </div>
      {state.status === "error" && state.message ? <p role="alert" className="text-sm font-semibold text-red-700">{state.message}</p> : null}
      <button type="submit" disabled={pending} className="primary-button w-full">{pending ? L("Kaydediliyor…", "Saving…") : L("Kaydet ve devam et", "Save and continue")}</button>
      <p className="text-xs text-[color:var(--muted)]">{L("E-posta adresine bir doğrulama bağlantısı göndereceğiz; AP sınavlarına başlamadan önce bağlantıyı aç.", "We will send a verification link to your email; open it before you start AP exams.")}</p>
    </form>
  );
}
