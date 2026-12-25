"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signInAction, type SignInFormState } from "@/app/actions/sign-in";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

const initialState: SignInFormState = { status: "idle" };

export function SignInForm({next}: {next?: string}) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, formAction, pending] = useActionState(signInAction, initialState);
  return (
    <form action={formAction} className="panel space-y-4">
<input type="hidden" name="next" value={next || ""} />
      <div>
        <label className="label" htmlFor="email">{L("E-posta veya giriş kodu", "Email or login ID")}</label>
        <input id="email" name="email" type="text" inputMode="email" autoComplete="username" autoCapitalize="none" spellCheck={false} required className="auth-input" />
      </div>
      <div>
        <div className="flex items-baseline justify-between gap-3">
          <label className="label" htmlFor="password">{L("Şifre", "Password")}</label>
          <Link href="/sifremi-unuttum" className="inline-flex min-h-11 items-center rounded-xl border border-[color:var(--border)] px-3 text-xs font-bold text-[color:var(--brand)] hover:bg-[color:var(--brand-soft)]">{L("Şifremi unuttum", "Forgot my password")}</Link>
        </div>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="auth-input" />
      </div>
      {state.status === "error" ? <p className="text-sm font-semibold text-[color:var(--danger)]">{state.message}</p> : null}
      <button type="submit" disabled={pending} className="primary-button w-full justify-center">
        {pending ? L("Giriş yapılıyor…", "Signing in…") : L("Giriş Yap", "Sign in")}
      </button>
    </form>
  );
}
