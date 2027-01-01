import { EbookShowcase } from "./EbookShowcase";
import { NETFENER_EBOOKS, ebookCopy, ebookLook, type NetfenerEbook } from "@/lib/netfener-ebooks";
import { EXAM_META } from "@/lib/exam-types";
import { displayFont } from "@/lib/display-font";

import { Lock } from "lucide-react";
import { BookCardActions } from "@/components/resources/BookCardActions";
import { AccessBadge } from "@/components/access/AccessBadge";
import { getAuthContext } from "@/server/auth/context";
import { addedBookSlugs } from "@/server/services/ebook-library.service";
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
  const user = signedIn ? await getAuthContext() : null;
  const added = new Set(user ? await addedBookSlugs(user.id) : []);
  const owned = (slug: string) => Boolean(offers[slug]?.ownsOnline || offers[slug]?.ownsPdf);
  return (
    <section className="mt-10" aria-labelledby="netfener-ebooks-heading">
      <h2 id="netfener-ebooks-heading" className={`${displayFont.className} text-[clamp(28px,3.2vw,40px)] uppercase leading-none tracking-tight text-[color:var(--foreground)]`}>{L("Netfener çalışma kitapları", "Netfener workbooks")}</h2>
      <p className="mt-3 text-sm leading-6 text-[color:var(--muted)]">{L("Her kitabın önizlemesini ücretsiz incele. Satın aldığında kitap hem dijital olarak okunur hem yazdırmaya hazır PDF olarak iner; fiyat tek.", "Look through every book's preview for free. Once bought, a book reads digitally and downloads as a print-ready PDF, for one price.")}</p>
      <ul className="mt-6 grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {books.map((book) => {
          const look = ebookLook(book.slug);
          const meta = EXAM_META[look.colour];
          return (
            <li key={book.slug} className="mx-auto flex w-full max-w-[340px] flex-col">
              <div className="relative">
                <EbookShowcase book={book} variant="reel" from={meta.from} to={meta.to} ghost={look.ghost} badge={L(`Dijital + PDF · ${book.pages} sayfa`, `Digital + PDF · ${book.pages} pages`)}>
                  <h3 className="text-xl font-extrabold leading-tight">{book.title}</h3>
                  <p className="mt-1 text-[13px] font-semibold text-white/85">{ebookCopy(book, locale).subtitle}</p>
                </EbookShowcase>
                {/* Padlock until the book is bought. */}
                {owned(book.slug) ? null : (
                  <span className="pointer-events-none absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full bg-slate-950/70 text-white shadow-lg backdrop-blur" aria-label={L("Kilitli: satın alınca açılır", "Locked: opens when bought")} role="img">
                    <Lock size={18} aria-hidden="true" />
                  </span>
                )}
              </div>
              <div className="mt-3 px-1"><AccessBadge kind={owned(book.slug) ? "owned" : "preview"} locale={locale} label={owned(book.slug) ? L("Sende", "Yours") : undefined} /></div>
              <p className="mt-2 line-clamp-2 px-1 text-sm leading-6 text-[color:var(--muted)]">{ebookCopy(book, locale).description}</p>
              <div className="mt-3 w-full px-1">
                <BookCardActions book={book} signedIn={signedIn} offer={offers[book.slug]} added={added.has(book.slug)} />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
