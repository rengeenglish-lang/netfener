"use client";
import { useActionState, useEffect, useRef } from "react";
import Link from "next/link";
import { confirmBookEmailAction, resendBookEmailAction, type BookEmailState } from "@/app/actions/book-email";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

export function BookEmailConfirmation({ token }: { token: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(confirmBookEmailAction, {} as BookEmailState);
  const form = useRef<HTMLFormElement>(null);
  const started = useRef(false);
  useEffect(() => { if (!started.current) { started.current = true; form.current?.requestSubmit(); } }, []);
  return <form action={action} ref={form} className="panel space-y-4 text-center">
    <input type="hidden" name="token" value={token} />
    <p role="status">{state.message ?? L("E-postan doğrulanıyor, kitaplarına yönlendiriliyorsun…", "Verifying your email and taking you to your books…")}</p>
    <button type="submit" disabled={pending} className="primary-button">{pending ? L("Kitapların açılıyor…", "Opening your books…") : L("Doğrula ve kitaplarımı aç", "Verify and open my books")}</button>
    {state.message ? <><Link className="secondary-button" href="/kitap-kaydini-tamamla">{L("Yeni bağlantı iste", "Ask for a new link")}</Link><Link className="ghost-button" href="/sign-in?next=%2Fdashboard%2Fbooks">{L("Şifremle giriş yap", "Sign in with my password")}</Link></> : null}
  </form>;
}

export function ResendBookEmailForm({ email = "" }: { email?: string }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, action, pending] = useActionState(resendBookEmailAction, {} as BookEmailState);
  return <form action={action} className="mt-6 space-y-3">
    <label className="label" htmlFor="book-email">{L("Kayıt olduğun e-posta", "The email you signed up with")}</label>
    <input id="book-email" name="email" type="email" defaultValue={email} required className="auth-input" />
    <button type="submit" disabled={pending} className="secondary-button">{L("Bağlantıyı yeniden gönder", "Send the link again")}</button>
    {state.message ? <p role="status" className="text-sm">{state.message}</p> : null}
  </form>;
}
