import { safeNextPath } from "@/lib/availability";
import Link from "next/link";
import type { Metadata } from "next";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { isGoogleConfigured } from "@/server/auth/google";
import { SignInForm } from "@/components/auth/SignInForm";

export const metadata: Metadata = { title: "Üye Girişi" };

export default async function SignInPage({searchParams}: {searchParams: Promise<{next?: string; error?: string; registered?: string; sifre?: string}>}) {
const params = await searchParams;
const next = safeNextPath(params.next);
  return (
    <div>
      <p className="eyebrow text-center">Üye Girişi</p>
      <h1 className="page-title text-center">Tekrar Hoş Geldin</h1>
      {params.registered ? (
        <p role="status" className="mt-4 text-center text-sm font-semibold text-emerald-700">
          Hesabın oluşturuldu. E-posta adresine bir doğrulama bağlantısı gönderdik; şimdi giriş yapabilirsin.
          {params.registered === "teacher" ? " Öğretmen başvurun yöneticilere iletildi; onaylanınca öğretmen paneli açılır." : ""}
        </p>
      ) : null}
      <p className="mt-3 text-center text-xs text-[color:var(--muted)]">Öğretmen misin? <a href="/register?rol=ogretmen" className="font-bold underline">Öğretmen olarak kaydol</a></p>
      {params.sifre === "yenilendi" ? <p role="status" className="mt-4 text-center text-sm font-semibold text-emerald-700">Şifren yenilendi. Yeni şifrenle giriş yapabilirsin.</p> : null}
      {params.error ? <p role="alert" className="mt-4 text-center text-sm font-semibold text-[color:var(--danger)]">Google ile giriş tamamlanamadı: hesabınız devre dışı olabilir veya Google e-postanız doğrulanmamış. Tekrar deneyin ya da e-posta ile giriş yapın.</p> : null}
      <div className="mt-6 space-y-4">
        {isGoogleConfigured() ? <GoogleButton next={next} label="Google ile giriş yap" /> : null}
        <SignInForm next={next} />
      </div>
      <div className="mt-6 rounded-2xl border border-[color:var(--border)] bg-[color:var(--brand-soft)] p-4 text-center">
        <p className="text-sm font-bold text-[color:var(--foreground)]">Henüz hesabın yok mu?</p>
        <p className="mt-1 text-sm text-[color:var(--muted)]">Ücretsiz hesabını bir dakikada oluştur.</p>
        <Link href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"} className="secondary-button mt-3 w-full justify-center">Hesap oluştur</Link>
      </div>
    </div>
  );
}
