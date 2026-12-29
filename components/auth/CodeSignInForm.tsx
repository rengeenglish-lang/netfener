"use client";

import { useActionState } from "react";
import { KeyRound } from "lucide-react";
import { signInWithCodeAction, type SignInFormState } from "@/app/actions/sign-in";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { t } from "@/lib/i18n";

const initial: SignInFormState = { status: "idle" };

/** BookR Class style: accounts made by the admin sign in with their code alone. */
export function CodeSignInForm({ next }: { next?: string | null }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(signInWithCodeAction, initial);
  return (
    <form action={action} className="panel space-y-3">
      <input type="hidden" name="next" value={next || ""} />
      <label className="label flex items-center gap-2" htmlFor="login-code"><KeyRound size={16} aria-hidden="true" /> {L("Giriş kodun var mı?", "Have a sign-in code?")}</label>
      <input id="login-code" name="code" required autoComplete="one-time-code" autoCapitalize="characters" spellCheck={false} placeholder="K7MQ-4XPA" maxLength={20} className="auth-input text-center font-mono text-lg uppercase tracking-[.25em]" />
      {state.status === "error" && state.message ? <p role="alert" className="text-sm font-semibold text-[color:var(--danger)]">{state.message}</p> : null}
      <button type="submit" disabled={pending} className="secondary-button w-full justify-center">{pending ? L("Giriş yapılıyor…", "Signing in…") : L("Kodla giriş yap", "Sign in with code")}</button>
    </form>
  );
}
