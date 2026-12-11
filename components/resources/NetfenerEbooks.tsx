import { EbookShowcase } from "./EbookShowcase";
import { NETFENER_EBOOKS, ebookCopy, ebookLook, type NetfenerEbook } from "@/lib/netfener-ebooks";
import { EXAM_META } from "@/lib/exam-types";
import { displayFont } from "@/lib/display-font";

import { EbookPurchase } from "@/components/resources/EbookPurchase";
import type { EbookOffer } from "@/server/services/ebooks.service";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function NetfenerEbooks({ books = NETFENER_EBOOKS, signedIn, offers }: {
  books?: readonly NetfenerEbook[];
  signedIn: boolean;
  offers: Record<string, EbookOffer>;
}) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  if (!books.length) return null;
  return (
    <section className="mt-10" aria-labelledby="netfener-ebooks-heading">
      <h2 id="netfener-ebooks-heading" className={`${displayFont.className} text-[clamp(28px,3.2vw,40px)] uppercase leading-none tracking-tight text-[color:var(--foreground)]`}>{L("Netfener çalışma kitapları", "Netfener workbooks")}</h2>
      <p className="mt-3 text-sm leading-6 text-[color:var(--muted)]">{L("10 sayfalık önizlemeyi giriş yapmadan inceleyin. Tam PDF, giriş yaptıktan ve ilgili kitabı satın aldıktan sonra indirilebilir.", "Preview 10 pages without signing in. The full PDF can be downloaded after you sign in and buy the book.")}</p>
      <ul className="mt-6 grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {books.map((book) => {
          const look = ebookLook(book.slug);
          const meta = EXAM_META[look.colour];
          return (
            <li key={book.slug} className="mx-auto flex w-full max-w-[340px] flex-col">
              <EbookShowcase book={book} variant="reel" from={meta.from} to={meta.to} ghost={look.ghost} badge={L(`PDF · ${book.pages} sayfa`, `PDF · ${book.pages} pages`)}>
                <h3 className="text-xl font-extrabold leading-tight">{book.title}</h3>
                <p className="mt-1 text-[13px] font-semibold text-white/85">{ebookCopy(book, locale).subtitle}</p>
              </EbookShowcase>
              <p className="mt-4 line-clamp-2 px-1 text-sm leading-6 text-[color:var(--muted)]">{ebookCopy(book, locale).description}</p>
              <div className="mt-3 w-full px-1">
                <EbookPurchase book={book} signedIn={signedIn} offer={offers[book.slug]} />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
