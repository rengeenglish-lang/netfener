import { safeNextPath } from "@/lib/availability";
import Link from "next/link";
import type { Metadata } from "next";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { isGoogleConfigured } from "@/server/auth/google";
import { SignInForm } from "@/components/auth/SignInForm";
import { CodeSignInForm } from "@/components/auth/CodeSignInForm";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Üye Girişi", "Sign in") };
}

export default async function SignInPage({searchParams}: {searchParams: Promise<{next?: string; error?: string; registered?: string; sifre?: string}>}) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
const params = await searchParams;
const next = safeNextPath(params.next);
  return (
    <div>
      <p className="eyebrow text-center">{L("Üye Girişi", "Sign in")}</p>
      <h1 className="page-title text-center">{L("Tekrar Hoş Geldin", "Welcome back")}</h1>
      {params.registered ? (
        <p role="status" className="mt-4 text-center text-sm font-semibold text-emerald-700">
          {L("Hesabın oluşturuldu. E-posta adresine bir doğrulama bağlantısı gönderdik; şimdi giriş yapabilirsin.", "Your account was created. We sent a verification link to your email address; you can sign in now.")}
          {params.registered === "teacher" ? L(" Öğretmen başvurun yöneticilere iletildi; onaylanınca öğretmen paneli açılır.", " Your teacher application was sent to the admins; the teacher panel opens once it is approved.") : ""}
        </p>
      ) : null}
      <p className="mt-3 text-center text-xs text-[color:var(--muted)]">{L("Öğretmen misin?", "Are you a teacher?")} <a href="/register?rol=ogretmen" className="font-bold underline">{L("Öğretmen olarak kaydol", "Sign up as a teacher")}</a></p>
      {params.sifre === "yenilendi" ? <p role="status" className="mt-4 text-center text-sm font-semibold text-emerald-700">{L("Şifren yenilendi. Yeni şifrenle giriş yapabilirsin.", "Your password was reset. You can sign in with your new password.")}</p> : null}
      {params.error ? <p role="alert" className="mt-4 text-center text-sm font-semibold text-[color:var(--danger)]">{L("Google ile giriş tamamlanamadı: hesabınız devre dışı olabilir veya Google e-postanız doğrulanmamış. Tekrar deneyin ya da e-posta ile giriş yapın.", "Signing in with Google could not be completed: your account may be disabled or your Google email may not be verified. Try again or sign in with email.")}</p> : null}
      <div className="mt-6 space-y-4">
        {isGoogleConfigured() ? <GoogleButton next={next} label={L("Google ile giriş yap", "Sign in with Google")} /> : null}
        <SignInForm next={next} />
        <CodeSignInForm next={next} />
      </div>
      <div className="mt-6 rounded-2xl border border-[color:var(--border)] bg-[color:var(--brand-soft)] p-4 text-center">
        <p className="text-sm font-bold text-[color:var(--foreground)]">{L("Henüz hesabın yok mu?", "Don’t have an account yet?")}</p>
        <p className="mt-1 text-sm text-[color:var(--muted)]">{L("Ücretsiz hesabını bir dakikada oluştur.", "Create your free account in a minute.")}</p>
        <Link href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"} className="secondary-button mt-3 w-full justify-center">{L("Hesap oluştur", "Create an account")}</Link>
      </div>
    </div>
  );
}
