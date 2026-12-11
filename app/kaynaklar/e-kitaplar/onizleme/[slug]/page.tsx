import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { findNetfenerEbook, ebookCopy } from "@/lib/netfener-ebooks";
import { getAuthContext } from "@/server/auth/context";
import { getEbookOffers } from "@/server/services/ebooks.service";
import { EbookPurchase } from "@/components/resources/EbookPurchase";
import { EbookPitchPanel } from "@/components/resources/EbookPitchPanel";
import { EbookPreviewSlider } from "@/components/resources/EbookPreviewSlider";
import { findEbookPitch } from "@/lib/netfener-ebook-copy";
import { ebookFreePromoEndLabel, isEbookFreePromoActive } from "@/lib/netfener-ebook-promo";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const book = findNetfenerEbook((await params).slug);
  return { title: book ? L(`${book.title} — 10 Sayfalık Önizleme`, `${book.title} — 10-Page Preview`) : L("Kitap bulunamadı", "Book not found") };
}
export default async function EbookPreviewPage({ params }: Props) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const book = findNetfenerEbook((await params).slug);
  if (!book) notFound();
  const user = await getAuthContext();
  const offers = await getEbookOffers(user?.id);
  const pitch = findEbookPitch(book.slug);
  return <main className="inner-page mx-auto w-full max-w-[1100px] px-4 py-12 sm:px-6">
    <Link className="ghost-button mb-5" href="/kaynaklar/e-kitaplar">{L("← E-Kitaplar", "← E-books")}</Link>
    <section className="panel">
      <p className="eyebrow">{L("Ücretsiz önizleme · 10 sayfa", "Free preview · 10 pages")}</p>
      <h1 className="page-title mt-3">{book.title}</h1>
      <p className="mt-3 font-semibold">{ebookCopy(book, locale).subtitle}</p>
      <p className="page-copy mt-3">{ebookCopy(book, locale).description}</p>
      <p className="mt-4 text-sm text-[color:var(--muted)]">{L(`Tam kitap: ${book.pages} sayfa. Önizleme herkese açıktır.`, `Full book: ${book.pages} pages. The preview is open to everyone.`)} {isEbookFreePromoActive() ? L(`${ebookFreePromoEndLabel()} tarihine kadar online okuma ve PDF kampanyası geçerlidir.`, `The online reading and PDF campaign runs until ${ebookFreePromoEndLabel()}.`) : L("Tam PDF için hesabınıza giriş yapmanız ve bu kitabı satın almanız gerekir.", "For the full PDF, sign in to your account and buy this book.")}</p>
      <div className="mt-6"><EbookPurchase book={book} signedIn={Boolean(user)} offer={offers[book.slug]} /></div>
      <a className="secondary-button mt-4" href={`/ebooks/previews/${book.slug}.pdf`} target="_blank" rel="noopener noreferrer">{L("10 sayfalık önizlemeyi PDF olarak aç", "Open the 10-page preview as PDF")}</a>
    </section>
    <EbookPreviewSlider key={book.slug} slug={book.slug} title={book.title} cover={book.cover} />
    {pitch && locale !== "en" ? <EbookPitchPanel title={book.title} pitch={pitch} /> : null}
    <section className="panel mt-10 text-center" aria-label={L("Tam kitaba erişim", "Full book access")}>
      <h2 className="text-xl font-bold">{L("Çalışmaya tam kitapla devam edin", "Keep studying with the full book")}</h2>
      <p className="my-4 text-sm text-[color:var(--muted)]">{isEbookFreePromoActive() ? L("Kampanya süresince tam kitap ücretsiz.", "The full book is free during the campaign.") : L("Ödeme onaylandıktan sonra tam PDF’yi hesabınızdan indirebilirsiniz.", "After payment is approved you can download the full PDF from your account.")}</p>
      <EbookPurchase book={book} signedIn={Boolean(user)} offer={offers[book.slug]} />
    </section>
  </main>;
}
