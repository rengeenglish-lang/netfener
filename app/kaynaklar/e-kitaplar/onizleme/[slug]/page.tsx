import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { findNetfenerEbook } from "@/lib/netfener-ebooks";
import { getAuthContext } from "@/server/auth/context";
import { getEbookOffers } from "@/server/services/ebooks.service";
import { EbookPurchase } from "@/components/resources/EbookPurchase";
import { EbookPitchPanel } from "@/components/resources/EbookPitchPanel";
import { EbookPreviewSlider } from "@/components/resources/EbookPreviewSlider";
import { findEbookPitch } from "@/lib/netfener-ebook-copy";
import { isEbookFreePromoActive } from "@/lib/netfener-ebook-promo";

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const book = findNetfenerEbook((await params).slug);
  return { title: book ? `${book.title} — 10 Sayfalık Önizleme` : "Kitap bulunamadı" };
}
export default async function EbookPreviewPage({ params }: Props) {
  const book = findNetfenerEbook((await params).slug);
  if (!book) notFound();
  const user = await getAuthContext();
  const offers = await getEbookOffers(user?.id);
  const pitch = findEbookPitch(book.slug);
  return <main className="inner-page mx-auto w-full max-w-[1100px] px-4 py-12 sm:px-6">
    <Link className="ghost-button mb-5" href="/kaynaklar/e-kitaplar">← E-Kitaplar</Link>
    <h1 className="sr-only">{book.title}</h1>
    <EbookPreviewSlider key={book.slug} slug={book.slug} title={book.title} cover={book.cover} />
    {pitch ? <EbookPitchPanel title={book.title} pitch={pitch} /> : null}
    <section className="panel mt-10 text-center" aria-label="Tam kitaba erişim">
      <h2 className="text-xl font-bold">Çalışmaya tam kitapla devam edin</h2>
      <p className="my-4 text-sm text-[color:var(--muted)]">{isEbookFreePromoActive() ? "Kampanya süresince tam kitap ücretsiz." : "Ödeme onaylandıktan sonra tam PDF’yi hesabınızdan indirebilirsiniz."}</p>
      <EbookPurchase book={book} signedIn={Boolean(user)} offer={offers[book.slug]} />
    </section>
  </main>;
}
