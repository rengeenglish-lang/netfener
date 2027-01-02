import Link from "next/link";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import type { NetfenerEbook } from "@/lib/netfener-ebooks";
import { EDITION_COPY, EDITION_COPY_EN } from "@/lib/netfener-ebook-editions";
import type { EbookOffer } from "@/server/services/ebooks.service";
import { ebookFreePromoEndLabel, isEbookFreePromoActive } from "@/lib/netfener-ebook-promo";
import { ebookLibraryHref } from "@/lib/ebook-library";
import { PrintBookDialog } from "./PrintBookDialog";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

/** The ways to buy a book (digital + PDF at one price, and the printed copy), plus whatever the reader already owns. */
export async function EbookPurchase({ book, signedIn, offer }: {
  book: NetfenerEbook;
  signedIn: boolean;
  offer?: EbookOffer;
}) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  if (isEbookFreePromoActive()) {
    const library = ebookLibraryHref(book.slug);
    return <div className="w-full space-y-4">
      <p className="rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">{L(`Bu kitap ${ebookFreePromoEndLabel()} tarihine kadar ücretsiz. Online okuma ve PDF.`, `This book is free until ${ebookFreePromoEndLabel()}. Online reading and PDF.`)}</p>
      <div className="flex flex-wrap gap-3">
        <Link className="primary-button" href={signedIn ? library : `/register?next=${encodeURIComponent(library)}`}>{signedIn ? L("Kitabımı aç", "Open my book") : L("Ücretsiz al", "Get it free")}</Link>
        <PrintBookDialog title={book.title} signedIn={signedIn} product={offer?.editions.print} returnTo={library} />
      </div>
    </div>;
  }

  const owned = signedIn && offer ? (
    <div className="flex flex-wrap gap-3">
      {offer.ownsOnline ? (
        <a className="primary-button" href={`/kaynaklar/e-kitaplar/oku/${book.slug}`} target="_blank" rel="noopener noreferrer">
          {L("Online oku", "Read online")}
        </a>
      ) : null}
      {offer.ownsPdf ? (
        <a className="secondary-button" href={`/api/ebooks/${book.slug}`} download={book.filename}>
          {L("PDF indir", "Download PDF")}
        </a>
      ) : null}
    </div>
  ) : null;

  // The digital book and its print-ready PDF are one purchase at one price (see slugsGranting),
  // so they are sold as one card at the PDF price, the same price the shelf shows. The online
  // product row is only a fallback for a book that has no PDF row yet.
  const digital = offer?.editions.pdf ?? offer?.editions.online;
  const ownsDigital = Boolean(offer?.ownsPdf || offer?.ownsOnline);
  const print = offer?.editions.print;
  const cards: Array<{ key: "digital" | "print"; sale: NonNullable<typeof digital> }> = [];
  if (digital && !ownsDigital) cards.push({ key: "digital", sale: digital });
  if (print) cards.push({ key: "print", sale: print });
  const copy = locale === "en" ? EDITION_COPY_EN : EDITION_COPY;
  const digitalCopy = {
    label: L("Dijital + yazdırılabilir PDF", "Digital + print-ready PDF"),
    note: L("Tarayıcıda oku ve tam kitabı PDF olarak indir; ikisi tek fiyat.", "Read in the browser and download the full book as a PDF; one price for both."),
  };
  if (!offer || (!owned && cards.length === 0)) {
    return (
      <p className="text-sm text-[color:var(--muted)]">
        {L("Satışa hazırlanıyor. 10 sayfalık önizlemeyi ücretsiz inceleyebilirsiniz.", "Coming to sale soon. You can view the 10-page preview for free.")}
      </p>
    );
  }

  return (
    <div className="w-full space-y-4">
      {owned}
      {cards.length ? (
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3">
          {cards.map(({ key, sale }) => {
            const text = key === "print" ? copy.print : digitalCopy;
            return (
              <li
                key={key}
                className="flex flex-col rounded-2xl border-2 border-[color:var(--border)] bg-[color:var(--surface)] p-4 transition hover:border-[color:var(--accent)]"
              >
                <p className="text-sm font-extrabold">{text.label}</p>
                <p className="mt-1 text-xs leading-5 text-[color:var(--muted)]">{text.note}</p>
                <p className="mt-3 text-xl font-black text-[color:var(--brand)]">{sale.price}</p>
                <div className="mt-3">
                  {key === "print" ? (
                    <PrintBookDialog title={book.title} signedIn={signedIn} product={sale} returnTo={ebookLibraryHref(book.slug)} />
                  ) : signedIn ? (
                    <AddToCartButton productId={sale.productId} />
                  ) : (
                    <Link
                      className="ghost-button -ml-4"
                      href={`/sign-in?next=${encodeURIComponent(`/kaynaklar/e-kitaplar/onizleme/${book.slug}`)}`}
                    >
                      {L("Giriş yap", "Sign in")}
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
