import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { getAuthContext } from "@/server/auth/context";
import { listSelectedEbooks, rememberEbook } from "@/server/services/ebook-library.service";
import { planEbookClaims } from "@/server/services/ebooks.service";
import { quota } from "@/server/services/plan-quotas.service";
import { claimEbookWithPlanAction } from "@/app/actions/ebook-plan";
import { getEbookOffers } from "@/server/services/ebooks.service";
import { NETFENER_EBOOKS, findNetfenerEbook } from "@/lib/netfener-ebooks";
import { EBOOK_REVIEW_UNLOCK_MESSAGE, EBOOK_REVIEW_UNLOCK_MESSAGE_EN, needsEbookReview } from "@/lib/ebook-review-reward";
import { isEbookFreePromoActive, ebookFreePromoEndLabel } from "@/lib/netfener-ebook-promo";
import { EbookDownloadButton } from "@/components/resources/EbookDownloadButton";
import { PrintBookDialog } from "@/components/resources/PrintBookDialog";
import { ResendBookEmailForm } from "@/components/auth/BookEmailConfirmation";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Kitaplarım", "My Books"), robots: { index: false, follow: false } };
}
export default async function MyBooksPage({ searchParams }: { searchParams: Promise<{ book?: string; hata?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  const { book: requestedSlug, hata } = await searchParams;
  const requested = findNetfenerEbook(requestedSlug ?? "");
  if (requested) await rememberEbook(user.id, requested.slug);
  const [selected, offers, claims, ebookQuota] = await Promise.all([listSelectedEbooks(user.id), getEbookOffers(user.id), planEbookClaims(user.id), quota(user, "ebooks")]);
  const promotion = Object.values(offers).find(offer => offer.promotion)?.promotion;
  const free = isEbookFreePromoActive();
  const slugs = new Set(selected.map(book => book.bookSlug));
  if (promotion?.firstBookSlug) slugs.add(promotion.firstBookSlug);
  const books = NETFENER_EBOOKS.filter(book => (free && promotion?.reviewUnlocked) || slugs.has(book.slug) || offers[book.slug]?.ownsOnline || offers[book.slug]?.ownsPdf);
  return <div className="space-y-7">
    <header><p className="eyebrow">{L("Kütüphanen", "Your library")}</p><h1 className="page-title">{L("Kitaplarım", "My books")}</h1><p className="page-copy">{L("Seçtiğin kitaplar burada. Online oku, PDF indir veya basılı kitap seçeneklerini incele.", "Your chosen books are here. Read online, download PDFs or look at printed copies.")}</p></header>
    {!user.emailVerifiedAt ? <section className="dashboard-panel max-w-2xl" aria-label={L("Kitap e-posta doğrulaması", "Book email verification")}>
      <h2 className="text-lg font-semibold">{L("Kitabını açmak için e-postanı doğrula.", "Verify your email to open your book.")}</h2><p className="mt-2 text-sm leading-6">{L("E-postandaki bağlantı seni doğrudan bu alana getirir. Bağlantı ulaşmadıysa yeniden isteyebilirsin.", "The link in your email brings you straight here. If it didn't arrive, you can ask for it again.")}</p><ResendBookEmailForm email={user.email} />
    </section> : null}
    {free ? <section className="dashboard-panel" aria-label={L("E-kitap kampanyası", "E-book campaign")}>
      <p className="text-sm leading-7">{locale === "en" ? `The campaign runs until ${ebookFreePromoEndLabel("en")}.` : `Kampanya ${ebookFreePromoEndLabel()} tarihine kadar geçerli.`} {promotion?.reviewUnlocked ? L("Yorumun sayesinde tüm kampanya e-kitaplarının PDF indirmeleri açıldı.", "Thanks to your review, PDF downloads for every campaign e-book are open.") : L(EBOOK_REVIEW_UNLOCK_MESSAGE, EBOOK_REVIEW_UNLOCK_MESSAGE_EN)}</p>
      {promotion?.trialEndsAt ? <p className="mt-3 text-sm">{L("7 günlük Pro dijital deneme bitişi", "Your 7-day Pro digital trial ends")}: {new Date(promotion.trialEndsAt).toLocaleString(intlLocale(locale), { timeZone: "Europe/Istanbul" })}. {L("Ödeme bilgisi veya otomatik yenileme yok.", "No payment details or automatic renewal.")}</p> : null}
      {promotion?.firstBookSlug && !promotion.reviewUnlocked ? <Link className="primary-button mt-4" href="/dashboard/reviews#netfener-yorumu">{L("Yorumumu paylaş ve diğer kitapları aç", "Share my review and unlock the other books")}</Link> : null}
    </section> : null}
    {books.length ? <div className="grid gap-6 xl:grid-cols-2">{books.map(book => {
      const offer = offers[book.slug];
      const readsWithPlan = claims.has(book.slug) && ebookQuota.included;
      const canRead = Boolean(offer?.ownsOnline || (free && user.emailVerifiedAt) || readsWithPlan);
      const canDownload = Boolean(offer?.ownsPdf || (free && user.emailVerifiedAt));
      return <article key={book.slug} aria-label={book.title} className="dashboard-panel flex flex-col gap-5 sm:flex-row">
        <Image src={book.cover} width={145} height={205} alt={L(`${book.title} kapağı`, `${book.title} cover`)} className="h-48 w-auto shrink-0 self-center object-contain sm:self-start" unoptimized />
        <div className="min-w-0 flex-1 space-y-4"><div><h2 className="text-xl font-semibold">{book.title}</h2><p className="mt-1 text-sm text-[color:var(--muted)]">{book.subtitle} · {book.pages} sayfa</p></div>
          {canRead ? <a href={`/kaynaklar/e-kitaplar/oku/${book.slug}`} target="_blank" rel="noopener noreferrer" className="primary-button">{L("Online oku", "Read online")}</a> : <Link className="secondary-button" href={`/kaynaklar/e-kitaplar/onizleme/${book.slug}`}>{L("Kitabı incele", "View the book")}</Link>}
          {!canRead && ebookQuota.included ? (ebookQuota.remaining > 0 ? <form action={claimEbookWithPlanAction.bind(null, book.slug)}><button className="primary-button">{L("Premium planınla ücretsiz online oku", "Read online free with your Premium plan")}</button><p className="mt-1 text-xs text-[color:var(--muted)]">{L(`Bu ay ${ebookQuota.used}/${ebookQuota.limit} e-kitap hakkını kullandın. PDF ve basılı kitap ayrıca satın alınır.`, `You have used ${ebookQuota.used}/${ebookQuota.limit} e-books this month. PDFs and printed books are bought separately.`)}</p></form> : <p className="text-xs font-semibold text-[color:var(--muted)]">{L(`Bu ayki ${ebookQuota.limit} ücretsiz e-kitap hakkını kullandın; yeni ay başında yenilenir.`, `You have used this month's ${ebookQuota.limit} free e-books; they renew at the start of the new month.`)}</p>) : null}
          {hata && requested?.slug === book.slug ? <p role="alert" className="text-sm font-semibold text-[color:var(--danger)]">{hata}</p> : null}
          <EbookDownloadButton key={`${book.slug}:${promotion?.reviewUnlocked}`} slug={book.slug} filename={book.filename} reviewRequired={!offer?.ownsPdf && free && needsEbookReview(promotion, book.slug)} disabled={!canDownload} />
          {!free && !offer?.ownsPdf ? <Link className="ghost-button" href={`/kaynaklar/e-kitaplar/onizleme/${book.slug}`}>{L("PDF satın alma seçenekleri", "PDF purchase options")}</Link> : null}
          <PrintBookDialog title={book.title} signedIn product={offer?.editions.print} />
        </div>
      </article>;
    })}</div> : <div className="dashboard-panel"><p className="text-sm">{L("Henüz bir kitap seçmedin.", "You haven't chosen a book yet.")}</p><Link className="primary-button mt-4" href="/kaynaklar/e-kitaplar">{L("Kitapları keşfet", "Explore the books")}</Link></div>}
    <Link className="secondary-button" href="/kaynaklar/e-kitaplar">{L("Başka kitap seç", "Choose another book")}</Link>
  </div>;
}
