import Link from "next/link";
import type { Metadata } from "next";
import { findNetfenerEbook } from "@/lib/netfener-ebooks";
import { ResendBookEmailForm } from "@/components/auth/BookEmailConfirmation";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "E-postanı kontrol et", "Check your email"), robots: { index: false, follow: false } };
}
export default async function BookRegistrationCompletePage({ searchParams }: { searchParams: Promise<{ book?: string; gonderim?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const params = await searchParams;
  const book = findNetfenerEbook(params.book ?? "");
  return <div className="panel">
    <p className="eyebrow">{L("Son bir adım", "One last step")}</p><h1 className="page-title">{L("E-postanı kontrol et.", "Check your email.")}</h1>
    <p className="page-copy">{book ? L(`${book.title} hesabındaki Kitaplarım alanına kaydedildi. `, `${book.title} was saved to My Books in your account. `) : ""}{L("E-postandaki bağlantıya tıkladığında adresin doğrulanır ve kitabının bulunduğu panele giriş yaparsın.", "When you click the link in your email, your address is verified and you sign in to the dashboard with your book.")}</p>
    {params.gonderim === "basarisiz" ? <p role="alert" className="mt-4 text-sm text-[color:var(--danger)]">{L("Hesabın oluşturuldu ancak e-posta gönderilemedi. Aşağıdan yeniden deneyebilir veya şifrenle giriş yapabilirsin.", "Your account was created but the email could not be sent. You can try again below or sign in with your password.")}</p> : <p className="mt-4 text-sm text-[color:var(--muted)]">{L("Bağlantı 30 dakika geçerlidir. Gelen kutuna ulaşmadıysa spam klasörünü de kontrol et.", "The link is valid for 30 minutes. If it is not in your inbox, check your spam folder too.")}</p>}
    <ResendBookEmailForm /><Link className="ghost-button mt-4" href="/sign-in?next=%2Fdashboard%2Fbooks">{L("Şifremle giriş yap", "Sign in with my password")}</Link>
  </div>;
}
