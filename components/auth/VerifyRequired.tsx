"use client";

import { useActionState } from "react";
import { BellRing, LogOut, MailCheck, RefreshCw } from "lucide-react";
import { resendVerificationAction, type ResendVerificationState } from "@/app/actions/email-verification";
import { signOutAction } from "@/app/actions/sign-out";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

const MESSAGES: Record<ResendVerificationState["status"], string | null> = {
  idle: null,
  sent: "A new verification link was sent. Check your inbox and your Spam folder.",
  verified: "Your email address is verified. Refresh the page to continue.",
  limited: "We sent several links in the last hour. Please try again a little later.",
  failed: "The email could not be sent right now. Please try again a little later.",
};
const MESSAGES_TR: Record<ResendVerificationState["status"], string | null> = {
  idle: null,
  sent: "Yeni bir doğrulama bağlantısı gönderildi. Gelen kutunuzu ve Spam klasörünüzü kontrol edin.",
  verified: "E-posta adresiniz doğrulandı. Devam etmek için sayfayı yenileyin.",
  limited: "Son bir saatte birkaç bağlantı gönderdik. Lütfen biraz sonra tekrar deneyin.",
  failed: "E-posta şu anda gönderilemedi. Lütfen biraz sonra tekrar deneyin.",
};

/**
 * Instead of the dashboard, for accounts a teacher created: nothing opens until the student proves
 * the address is theirs, because the exam and result notices go to it.
 */
export function VerifyRequired({ email, teacherName }: { email: string; teacherName?: string | null }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [state, formAction, pending] = useActionState(resendVerificationAction, { status: "idle" } as ResendVerificationState);
  const message = (locale === "tr" ? MESSAGES_TR : MESSAGES)[state.status];
  return (
    <main lang={locale} className="flex min-h-[70vh] items-center justify-center p-4">
      <section className="dashboard-panel w-full max-w-lg text-center" aria-labelledby="verify-required-title">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-[color:var(--brand-soft)] text-[color:var(--brand)]"><MailCheck size={28} aria-hidden="true" /></span>
        <h1 id="verify-required-title" className="mt-4 text-2xl font-black">{L("Devam etmek için e-postanızı doğrulayın", "Verify your email to continue")}</h1>
        <p className="mt-2 text-sm text-[color:var(--muted)]">
          {locale === "tr" ? (
            <>
              {teacherName ? <>Bu hesabı öğretmeniniz <strong className="text-[color:var(--foreground)]">{teacherName}</strong> oluşturdu. </> : null}
              <strong className="text-[color:var(--foreground)]">{email}</strong> adresine bir doğrulama bağlantısı gönderdik. Bağlantıyı açın, sonra buraya dönün. O zamana kadar AP denemeleriniz ve paneliniz kilitli kalır.
            </>
          ) : (
            <>
              {teacherName ? <>Your teacher <strong className="text-[color:var(--foreground)]">{teacherName}</strong> created this account. </> : null}
              We sent a verification link to <strong className="text-[color:var(--foreground)]">{email}</strong>. Open it, then come back here. Until then your AP mocks and dashboard stay locked.
            </>
          )}
        </p>
        <div className="mt-4 rounded-xl bg-[color:var(--canvas)] p-4 text-left text-sm">
          <p className="flex items-center gap-2 font-bold"><BellRing size={16} aria-hidden="true" /> {L("Bu neden önemli", "Why this matters")}</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[color:var(--muted)]">
            <li>{L("Size yeni bir deneme hazır olduğunda e-postayla haber verilir.", "You are told by email when a new mock is ready for you.")}</li>
            <li>{L("Sonuçlarınız çıktığında haber verilir.", "You are told when your results are out.")}</li>
            <li>{L("Hesap bildirimleri ve şifrenizi unutursanız hesabınıza dönüş yolu bu adrese gelir.", "Account notices, and the way back in if you forget your password, go to this address.")}</li>
          </ul>
        </div>
        {message ? <p className="mt-4 rounded-lg bg-[color:var(--brand-soft)] px-3 py-2 text-sm font-semibold" role="status">{message}</p> : null}
        <div className="mt-5 flex flex-col items-center gap-3">
          <a href="" className="primary-button inline-flex items-center gap-1.5"><RefreshCw size={16} aria-hidden="true" /> {L("Doğruladım", "I have verified it")}</a>
          {state.status !== "sent" && state.status !== "verified" ? (
            <form action={formAction}>
              <button type="submit" disabled={pending} className="ghost-button">{pending ? L("Gönderiliyor…", "Sending…") : L("Bağlantıyı yeniden gönder", "Send the link again")}</button>
            </form>
          ) : null}
          <p className="text-xs text-[color:var(--muted)]">{L("Adres yanlış mı? Öğretmeninizden düzeltmesini isteyin.", "Wrong address? Ask your teacher to correct it.")}</p>
          <form action={signOutAction}>
            <button type="submit" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[color:var(--muted)] underline"><LogOut size={14} aria-hidden="true" /> {L("Çıkış yap", "Sign out")}</button>
          </form>
        </div>
      </section>
    </main>
  );
}
