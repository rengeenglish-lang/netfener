import Link from "next/link";
import { BookOpen, Download, Eye } from "lucide-react";
import { AddToCartButton } from "@/components/cart/AddToCartButton";
import type { NetfenerEbook } from "@/lib/netfener-ebooks";
import type { EbookOffer } from "@/server/services/ebooks.service";
import { ebookLibraryHref } from "@/lib/ebook-library";
import { PrintBookDialog } from "./PrintBookDialog";
import { BookShelfButton } from "./BookShelfButton";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

/**
 * A book card's buttons. Owned: read it or download the PDF. Not owned: one price for the digital
 * book and its print-ready PDF (buying either edition opens both), add to cart, preview, and
 * "Kitaplarıma ekle" to keep it in the menu. The printed copy stays a separate order.
 */
export async function BookCardActions({ book, signedIn, offer, added }: { book: NetfenerEbook; signedIn: boolean; offer?: EbookOffer; added: boolean }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const owned = Boolean(offer?.ownsOnline || offer?.ownsPdf);
  const sale = offer?.editions.pdf ?? offer?.editions.online;
  const preview = `/kaynaklar/e-kitaplar/onizleme/${book.slug}`;
  return (
    <div className="w-full space-y-3">
      {owned ? (
        <div className="flex flex-wrap gap-2">
          <a className="primary-button" href={`/kaynaklar/e-kitaplar/oku/${book.slug}`} target="_blank" rel="noopener noreferrer"><BookOpen size={16} aria-hidden="true" /> {L("Oku", "Read")}</a>
          <a className="secondary-button" href={`/api/ebooks/${book.slug}`} download={book.filename}><Download size={16} aria-hidden="true" /> PDF</a>
        </div>
      ) : (
        <div className="rounded-2xl border-2 border-[color:var(--border)] bg-[color:var(--surface)] p-3">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-bold text-[color:var(--muted)]">{L("Dijital + yazdırılabilir PDF", "Digital + print-ready PDF")}</span>
            {sale ? <span className="text-lg font-black text-[color:var(--brand)]">{sale.price}</span> : null}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {sale ? (signedIn ? <AddToCartButton productId={sale.productId} /> : <Link className="primary-button text-sm" href={`/sign-in?next=${encodeURIComponent("/kaynaklar/e-kitaplar")}`}>{L("Giriş yap ve satın al", "Sign in to buy")}</Link>) : <span className="text-xs text-[color:var(--muted)]">{L("Satışa hazırlanıyor", "Coming to sale soon")}</span>}
            <Link className="ghost-button text-sm" href={preview}><Eye size={15} aria-hidden="true" /> {L("Önizle", "Preview")}</Link>
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {signedIn ? <BookShelfButton slug={book.slug} title={book.title} added={added} /> : null}
        <PrintBookDialog title={book.title} signedIn={signedIn} product={offer?.editions.print} returnTo={ebookLibraryHref(book.slug)} />
      </div>
    </div>
  );
}
