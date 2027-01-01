import { findNetfenerEbook, type NetfenerEbook } from "@/lib/netfener-ebooks";
import { FLAT_SHIPPING_TRY, formatTRY } from "@/lib/pricing";

/**
 * A book is sold in three editions, each its own product row. The PDF edition keeps the bare
 * slug the catalogue has always used, so existing orders and bundles keep working untouched.
 */
export const EBOOK_EDITIONS = ["online", "pdf", "print"] as const;
export type EbookEdition = (typeof EBOOK_EDITIONS)[number];

export const EDITION_COPY_EN: Record<EbookEdition, { label: string; note: string }> = {
  online: { label: "Read online", note: "In the browser, turning pages. No download." },
  pdf: { label: "Download PDF", note: "The full book, kept on your own device." },
  print: { label: "Printed book", note: `Printed to order and delivered to your address within 2 weeks of payment approval. Includes online reading; PDF separate. Shipping ${formatTRY(FLAT_SHIPPING_TRY)}.` },
};

export const EDITION_COPY: Record<EbookEdition, { label: string; note: string }> = {
  online: { label: "Online oku", note: "Tarayıcıda, sayfa çevirerek. İndirme yok." },
  pdf: { label: "PDF indir", note: "Tam kitap, kendi cihazında saklanır." },
  print: { label: "Basılı kitap", note: `Siparişe özel basılır, ödeme onayından sonra 2 hafta içinde adresine teslim edilir. Online okuma dahil, PDF ayrı. Kargo ${formatTRY(FLAT_SHIPPING_TRY)}.` },
};

const SUFFIX: Record<Exclude<EbookEdition, "pdf">, string> = { online: "online", print: "basili" };

/** The product slug that sells this edition of this book. */
export function editionSlug(bookSlug: string, edition: EbookEdition): string {
  return edition === "pdf" ? bookSlug : `${bookSlug}-${SUFFIX[edition]}`;
}

/** Product slugs whose purchase grants this edition, strongest entitlement first.
 *  The digital book and its print-ready PDF are one purchase at one price: buying either edition
 *  opens both. A printed copy also reads online; the PDF of a printed copy is bought separately. */
export function slugsGranting(bookSlug: string, edition: EbookEdition): string[] {
  if (edition === "online") {
    return [editionSlug(bookSlug, "online"), bookSlug, editionSlug(bookSlug, "print")];
  }
  if (edition === "pdf") return [bookSlug, editionSlug(bookSlug, "online")];
  return [editionSlug(bookSlug, "print")];
}

/** The book and edition a product slug sells, or undefined when it is not one of our books. */
export function findNetfenerEdition(productSlug: string): { book: NetfenerEbook; edition: EbookEdition } | undefined {
  for (const edition of ["online", "print"] as const) {
    const suffix = `-${SUFFIX[edition]}`;
    if (productSlug.endsWith(suffix)) {
      const book = findNetfenerEbook(productSlug.slice(0, -suffix.length));
      return book ? { book, edition } : undefined;
    }
  }
  const book = findNetfenerEbook(productSlug);
  return book ? { book, edition: "pdf" } : undefined;
}
