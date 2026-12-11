import type { Metadata } from "next";
import Link from "next/link";
import { LifeBuoy, Mail, MessageCircle } from "lucide-react";
import { PageHero } from "@/components/ui/PageHero";
import { OpenLiveChatButton } from "@/components/support/LiveChatWidget";
import { helpFaq } from "@/content/help-faq.en";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { HelpGallery } from "@/components/support/HelpGallery";
import { SUPPORT_EMAIL } from "@/lib/social";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
    title: t(locale, "Yardım Masası", "Help Desk"),
    description: t(locale, "Hesap, planlar, ödemeler, iadeler, canlı dersler, seviye tespit sınavları ve teknik sorunlar hakkında sık sorulan sorular ve canlı destek.", "Frequently asked questions and live support about accounts, plans, payments, refunds, live lessons, level tests and technical problems."),
  };
}

export default async function HelpDeskPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  return (
    <main className="inner-page mx-auto w-full max-w-[1000px] px-4 py-14 sm:px-6 lg:px-8">
      <PageHero>
        <p className="eyebrow">{L("YARDIM MASASI", "HELP DESK")}</p>
        <h1 className="page-title">{L("Size nasıl yardımcı olabiliriz?", "How can we help you?")}</h1>
        <p className="page-copy">{L("Sık sorulan soruların yanıtlarını aşağıda bulabilir, aradığını bulamazsan canlı destek ekibimize yazabilirsin.", "You can find answers to frequently asked questions below. If you can’t find what you need, write to our live support team.")}</p>
      </PageHero>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="panel flex flex-col gap-3">
          <MessageCircle className="text-[color:var(--accent-strong)]" aria-hidden="true" />
          <h2 className="font-extrabold">{L("Canlı destek", "Live support")}</h2>
          <p className="text-sm text-[color:var(--muted)]">{L("Ekibimiz çevrim içiyken anında yanıt verir; çevrim dışıyken bıraktığın mesajlara e-postayla dönüş yapılır.", "Our team replies straight away when online; when offline, we answer the messages you leave by email.")}</p>
          <OpenLiveChatButton fallbackEmail={SUPPORT_EMAIL} className="primary-button mt-auto text-xs" />
        </div>
        <div className="panel flex flex-col gap-3">
          <Mail className="text-[color:var(--accent-strong)]" aria-hidden="true" />
          <h2 className="font-extrabold">{L("E-posta", "Email")}</h2>
          <p className="text-sm text-[color:var(--muted)]">{L("İade ve fatura talepleri için sipariş numaranla birlikte yaz.", "For refund and invoice requests, write with your order number.")}</p>
          <a href={`mailto:${SUPPORT_EMAIL}`} className="secondary-button mt-auto text-xs">{SUPPORT_EMAIL}</a>
        </div>
        <div className="panel flex flex-col gap-3">
          <LifeBuoy className="text-[color:var(--accent-strong)]" aria-hidden="true" />
          <h2 className="font-extrabold">{L("Öğretmenine sor", "Ask your teacher")}</h2>
          <p className="text-sm text-[color:var(--muted)]">{L("Ders içeriğiyle ilgili sorularını doğrudan öğretmenine iletebilirsin.", "You can send questions about lesson content straight to your teacher.")}</p>
          <Link href="/dashboard/mesajlar" className="secondary-button mt-auto text-xs">{L("Mesajlarım", "My messages")}</Link>
        </div>
      </div>

      <HelpGallery categories={helpFaq(locale)} />

      <p className="mt-10 text-sm leading-7 text-[color:var(--muted)]">
        {locale === "en" ? (
          <>For the full terms, see the <Link href="/legal/iade-politikasi" className="font-bold underline">Refund Policy</Link>,{" "}
          <Link href="/legal/kullanim-kosullari" className="font-bold underline">Terms of Use</Link> and{" "}
          <Link href="/legal/mesafeli-satis-sozlesmesi" className="font-bold underline">Distance Sales Agreement</Link> (in Turkish, the binding version).</>
        ) : (
          <>Ayrıntılı koşullar için <Link href="/legal/iade-politikasi" className="font-bold underline">İade Politikası</Link>,{" "}
          <Link href="/legal/kullanim-kosullari" className="font-bold underline">Kullanım Koşulları</Link> ve{" "}
          <Link href="/legal/mesafeli-satis-sozlesmesi" className="font-bold underline">Mesafeli Satış Sözleşmesi</Link> sayfalarını inceleyebilirsin.</>
        )}
      </p>
    </main>
  );
}
