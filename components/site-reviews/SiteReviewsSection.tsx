import Link from "next/link";
import { SiteReviewCard, type PublicReview } from "./SiteReviewCard";
import { t, type Locale } from "@/lib/i18n";

/** Only real approved reviews belong in the public homepage's social proof. */
export function SiteReviewsSection({ reviews, className = "mt-20", locale = "tr" }: { reviews: PublicReview[]; className?: string; locale?: Locale }) {
  if (!reviews.length) return null;
  return (
    <section id="yorumlar" className={`mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8 ${className}`}>
      <p className="eyebrow">{t(locale, "Öğrenci Yorumları", "Student reviews")}</p>
      <h2 className="section-title">{t(locale, "Öğrencilerimiz ne diyor?", "What our students say")}</h2>
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {reviews.map(review => <SiteReviewCard key={review.id} review={review} locale={locale} />)}
      </div>
      <p className="mt-6 text-center"><Link href="/yorumlar" className="secondary-button">{t(locale, "Tüm yorumlar", "All reviews")}</Link></p>
    </section>
  );
}
