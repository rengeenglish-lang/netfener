import { parseSource } from "@/lib/seo/attribution";
import { safeNextPath } from "@/lib/availability";
import Link from "next/link";
import type { Metadata } from "next";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { isGoogleConfigured } from "@/server/auth/google";
import { ebookFromNextPath } from "@/lib/ebook-library";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { listSubjects } from "@/server/services/ap.service";
import { teacherSubjectGroups } from "@/lib/teacher-subjects";
import { cookies } from "next/headers";
import { REFERRAL_COOKIE, REFERRAL_PERCENT, isReferralCode } from "@/server/services/referrals.service";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Hesap Oluştur", "Create an account") };
}

export default async function RegisterPage({searchParams}: {searchParams: Promise<{next?: string; src?: string; ref?: string; rol?: string}>}) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
const params = await searchParams;
const next = safeNextPath(params.next);
const book = ebookFromNextPath(next);
const src = parseSource(params.src) ? params.src : undefined;
const ref = isReferralCode(params.ref?.toUpperCase()) ? params.ref!.toUpperCase() : (await cookies()).get(REFERRAL_COOKIE)?.value;
  return (
    <div>
      <p className="eyebrow text-center">{L("Öğrenme Yolculuğuna Başla", "Start your learning journey")}</p>
      <h1 className="page-title text-center">{L("Hesabını Oluştur", "Create your account")}</h1>
      {book ? <p className="mt-3 text-center text-sm">{L("Seçtiğin kitap:", "Your chosen book:")} <strong>{book.title}</strong>. {L("Kayıttan sonra e-postandaki bağlantı seni kitabına götürür.", "After signing up, the link in your email takes you to your book.")}</p> : null}
      {isReferralCode(ref) ? (
        <p className="mt-3 rounded-lg bg-emerald-50 px-4 py-2 text-center text-sm font-semibold text-emerald-800">
          {L(`Bir arkadaşın seni davet etti: üye olunca ilk siparişinde %${REFERRAL_PERCENT} indirim kazanırsın.`, `A friend invited you: sign up and get ${REFERRAL_PERCENT}% off your first order.`)}
        </p>
      ) : null}
      <div className="mt-6 space-y-4">
        {!book && isGoogleConfigured() ? (
          <div>
            <GoogleButton next={next} src={src} label={L("Google ile üye ol", "Sign up with Google")} />
            <p className="mt-2 text-center text-xs text-[color:var(--muted)]">
              {locale === "en" ? <>By continuing with Google you accept the <Link href="/legal/uyelik-sozlesmesi" className="underline">Membership Agreement</Link> (in Turkish).</> : <>Google ile devam ederek <Link href="/legal/uyelik-sozlesmesi" className="underline">Üyelik Sözleşmesi</Link>&apos;ni kabul etmiş olursun.</>}
            </p>
          </div>
        ) : null}
        <RegisterForm bookFlow={Boolean(book)} next={next} src={src} referral={isReferralCode(ref) ? ref : undefined} teacher={params.rol === "ogretmen"} subjectGroups={teacherSubjectGroups((await listSubjects().catch(() => [])).map((s) => s.name))} />
      </div>
      <p className="mt-4 text-center text-sm text-slate-500">
        {L("Zaten üye misin?", "Already a member?")}{" "}
        <Link href={next ? `/sign-in?next=${encodeURIComponent(next)}` : "/sign-in"} className="font-bold text-[color:var(--brand)]">
          {L("Giriş Yapın", "Sign in")}
        </Link>
      </p>
    </div>
  );
}
