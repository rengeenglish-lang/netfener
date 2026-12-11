import { Star } from "lucide-react";
import { REWARD_DISCLOSURE, youtubeEmbedUrl } from "@/lib/site-reviews";
import { EBOOK_REVIEW_REWARD_DISCLOSURE } from "@/lib/ebook-review-reward";
import { t, type Locale } from "@/lib/i18n";

const EXAM_LABEL: Record<string, string> = {
  YDS: "YDS",
  YOKDIL_SOSYAL: "YÖKDİL Sosyal",
  YOKDIL_SAGLIK: "YÖKDİL Sağlık",
  YOKDIL_FEN: "YÖKDİL Fen",
  IELTS: "IELTS",
  TOEFL: "TOEFL",
  PTE: "PTE",
};

export type PublicReview = {
  id: string;
  kind: "TEXT" | "VIDEO";
  rating: number;
  displayName: string;
  examCode: string | null;
  body: string;
  videoKey: string | null;
  videoUrl: string | null;
  rewardCouponId: string | null;
  ebookRewarded?: boolean;
};

export function ReviewVideo({ review, locale = "tr" }: { review: Pick<PublicReview, "id" | "videoKey" | "videoUrl">; locale?: Locale }) {
  if (review.videoKey) {
    return <video src={`/api/reviews/${review.id}/video`} controls preload="metadata" playsInline className="aspect-video w-full rounded-xl bg-black" />;
  }
  if (!review.videoUrl) return null;
  const embed = youtubeEmbedUrl(review.videoUrl);
  return embed ? (
    <iframe src={embed} title={t(locale, "Video yorum", "Video review")} loading="lazy" allow="encrypted-media; picture-in-picture" allowFullScreen className="aspect-video w-full rounded-xl" />
  ) : (
    <a href={review.videoUrl} target="_blank" rel="noopener noreferrer nofollow" className="secondary-button w-full justify-center text-sm">{t(locale, "Videoyu izle ↗", "Watch the video ↗")}</a>
  );
}

export function SiteReviewCard({ review, locale = "tr" }: { review: PublicReview; locale?: Locale }) {
  return (
    <figure className="panel flex flex-col gap-3">
      {review.kind === "VIDEO" ? <ReviewVideo review={review} locale={locale} /> : null}
      <div className="flex items-center gap-0.5" aria-label={t(locale, `${review.rating} / 5 puan`, `${review.rating} out of 5`)}>
        {[1, 2, 3, 4, 5].map((v) => (
          <Star key={v} size={15} aria-hidden="true" className={review.rating >= v ? "fill-[color:var(--warning)] text-[color:var(--warning)]" : "text-[color:var(--border-strong)]"} />
        ))}
      </div>
      {review.body ? <blockquote className="whitespace-pre-line text-sm leading-6 text-[color:var(--foreground)]">&ldquo;{review.body}&rdquo;</blockquote> : null}
      <figcaption className="mt-auto border-t border-[color:var(--border)] pt-3">
        <p className="text-sm font-extrabold">{review.displayName}</p>
        {review.examCode ? <p className="text-xs font-bold text-[color:var(--brand)]">{t(locale, `${EXAM_LABEL[review.examCode] ?? review.examCode} öğrencisi`, `${EXAM_LABEL[review.examCode] ?? review.examCode} student`)}</p> : null}
        {review.rewardCouponId ? <p className="mt-1 text-[11px] text-[color:var(--muted)]">{t(locale, REWARD_DISCLOSURE, "The student who shared this review received a plan discount.")}</p> : null}
        {review.ebookRewarded ? <p className="mt-1 text-[11px] text-[color:var(--muted)]">{t(locale, EBOOK_REVIEW_REWARD_DISCLOSURE, "Free e-book access and a 7-day digital trial were given for this review. The reward does not depend on the rating.")}</p> : null}
      </figcaption>
    </figure>
  );
}
