import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/ui/PageHero";
import { SiteReviewCard } from "@/components/site-reviews/SiteReviewCard";
import { listPublishedSiteReviews } from "@/server/services/site-reviews.service";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return {
  title: t(locale, "Öğrenci Yorumları", "Student Reviews"),
  description: t(locale, "Netfener öğrencilerinin yazılı ve video yorumları.", "Written and video reviews from Netfener students."),
};
}

export default async function ReviewsPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const reviews = await listPublishedSiteReviews(120);
  const average = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  return (
    <main className="inner-page mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-6 lg:px-8">
      <PageHero>
        <p className="eyebrow">{L("Öğrenci Yorumları", "Student Reviews")}</p>
        <h1 className="page-title">{L("Netfener öğrencileri ne diyor?", "What do Netfener students say?")}</h1>
        {reviews.length ? (
          <p className="page-copy">
            {L(`${reviews.length} yorum · ortalama ${average.toLocaleString("tr-TR", { maximumFractionDigits: 1 })} / 5. Tüm yorumlar gerçek öğrencilerden gelir ve yayından önce incelenir.`, `${reviews.length} reviews · average ${average.toLocaleString("en-GB", { maximumFractionDigits: 1 })} / 5. Every review comes from a real student and is checked before it is published.`)}
          </p>
        ) : null}
      </PageHero>
      {reviews.length ? (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((r) => (
            <SiteReviewCard key={r.id} review={r} locale={locale} />
          ))}
        </div>
      ) : (
        <div className="panel mx-auto mt-8 max-w-xl text-center">
          <p className="font-bold">{L("Henüz yayınlanmış yorum yok.", "No reviews published yet.")}</p>
          <p className="mt-2 text-sm text-[color:var(--muted)]">{L("Netfener’i kullandıysan ilk yorumu sen yaz.", "If you have used Netfener, write the first review.")}</p>
          <Link href="/dashboard/reviews#netfener-yorumu" className="primary-button mt-5">{L("İlk yorumu sen yaz", "Write the first review")}</Link>
        </div>
      )}
      {reviews.length ? (
        <p className="mt-10 text-center">
          <Link href="/dashboard/reviews#netfener-yorumu" className="primary-button">Sen de yorum yaz</Link>
        </p>
      ) : null}
    </main>
  );
}
