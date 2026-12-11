import Link from "next/link";
import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { isResetTokenValid } from "@/server/services/account-email.service";
import { t as translate } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: translate(locale, "Yeni Şifre", "New password"), robots: { index: false }, referrer: "no-referrer" };
}

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => translate(locale, tr, en);
  const { t } = await searchParams;
  // Only checked here; the link is used up when the form is sent, so mail scanners opening it do no harm.
  const valid = await isResetTokenValid(t);
  return (
    <div>
      <p className="eyebrow text-center">{L("Şifre Sıfırlama", "Password reset")}</p>
      <h1 className="page-title text-center">{valid ? L("Yeni şifreni belirle", "Set your new password") : L("Bağlantı geçersiz", "Invalid link")}</h1>
      {valid && t ? (
        <div className="mt-6">
          <ResetPasswordForm token={t} />
        </div>
      ) : (
        <div className="panel mt-6 space-y-3 text-center">
          <p className="text-sm text-slate-600">{L("Bu bağlantının süresi dolmuş ya da daha önce kullanılmış. Bağlantılar 1 saat geçerlidir ve bir kez kullanılabilir.", "This link has expired or has already been used. Links are valid for 1 hour and can be used once.")}</p>
          <Link href="/sifremi-unuttum" className="primary-button justify-center">{L("Yeni bağlantı iste", "Ask for a new link")}</Link>
        </div>
      )}
    </div>
  );
}
