import Link from "next/link";
import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Şifremi Unuttum", "Forgot password"), robots: { index: false } };
}

export default async function ForgotPasswordPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  return (
    <div>
      <p className="eyebrow text-center">{L("Şifremi Unuttum", "Forgot password")}</p>
      <h1 className="page-title text-center">{L("Şifreni sıfırla", "Reset your password")}</h1>
      <p className="page-copy mx-auto text-center">{L("Hesabına kayıtlı e-posta adresini yaz; yeni şifre belirlemen için bir bağlantı gönderelim.", "Enter the email address on your account and we will send you a link to set a new password.")}</p>
      <div className="mt-6">
        <ForgotPasswordForm />
      </div>
      <p className="mt-4 text-center text-sm text-slate-500">
        {L("Şifreni hatırladın mı?", "Remembered your password?")} <Link href="/sign-in" className="font-bold text-[color:var(--brand)]">{L("Giriş yap", "Sign in")}</Link>
      </p>
    </div>
  );
}
