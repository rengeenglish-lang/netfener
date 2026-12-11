import type { Metadata } from "next";
import { Star } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { listPurchasedProductsForUser, listMyReviews } from "@/server/services/reviews.service";
import { upsertReviewAction, deleteReviewAction } from "@/app/actions/reviews";
import { AccountHeader } from "@/components/dashboard/AccountHeader";
import { AccountTabs } from "@/components/dashboard/AccountTabs";
import { ReviewForm } from "@/components/dashboard/ReviewForm";
import { SiteReviewForm } from "@/components/site-reviews/SiteReviewForm";
import { listMySiteReviews, myRewardCoupons, reviewPromotionOn, videoUploadsAvailable } from "@/server/services/site-reviews.service";
import { REWARD_PERCENT, defaultDisplayName } from "@/lib/site-reviews";
import Link from "next/link";
import { isEbookFreePromoActive } from "@/lib/netfener-ebook-promo";
import { EBOOK_REVIEW_UNLOCK_MESSAGE, EBOOK_REVIEW_UNLOCK_MESSAGE_EN } from "@/lib/ebook-review-reward";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

const STATUS_LABEL = { PENDING: "İncelemede", APPROVED: "Yayında", REJECTED: "Yayınlanmadı" } as const;
const STATUS_LABEL_EN = { PENDING: "Under review", APPROVED: "Published", REJECTED: "Not published" } as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Yorumlarım", "My Reviews") };
}

export default async function ReviewsPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;

  const [products, reviews, siteReviews, coupons, promotionOn] = await Promise.all([
    listPurchasedProductsForUser(user.id),
    listMyReviews(user.id),
    listMySiteReviews(user.id),
    myRewardCoupons(user.id),
    reviewPromotionOn(),
  ]);
  const rewarded = { TEXT: siteReviews.some((r) => r.kind === "TEXT" && r.rewardCouponId), VIDEO: siteReviews.some((r) => r.kind === "VIDEO" && r.rewardCouponId) };
  const couponById = new Map(coupons.map((c) => [c.id, c]));
  const reviewByProductId = new Map(reviews.map((r) => [r.productId, r]));

  return (
    <div>
      <AccountHeader name={user.name} email={user.email} activeTabLabel={L("Yorumlarım", "My reviews")} />
      <AccountTabs active="Yorumlarım" />

      <section id="netfener-yorumu" className="mt-8 scroll-mt-24 space-y-4">
        <div>
          <h2 className="text-xl font-extrabold">{L("Netfener hakkında yorum yaz", "Write a review of Netfener")}</h2>
          {isEbookFreePromoActive() ? <div className="mt-3 rounded-xl border border-[color:var(--border)] bg-[color:var(--canvas)] p-4 text-sm leading-7">
            <p>{L(EBOOK_REVIEW_UNLOCK_MESSAGE, EBOOK_REVIEW_UNLOCK_MESSAGE_EN)}</p>
            <p className="mt-2">{L("Deneme; konu anlatımları, pratik sorular ve deneme sınavlarını kapsar. Bir hesap bir kez yararlanabilir. Yayın onayı beklenmez; yorumlar yayınlanmadan önce ayrıca incelenir.", "The trial covers topic lessons, practice questions and mock exams. Each account can use it once. You don't wait for publication; reviews are checked separately before they go live.")}</p>
            {!user.emailVerifiedAt ? <p className="mt-2 font-semibold">{L("Kitap hediyesi ve deneme için e-postanı doğrulamalısın.", "Verify your email to get the book gift and the trial.")} <Link href="/dashboard/books" className="underline">{L("Kitaplarıma dön", "Back to my books")}</Link></p> : null}
          </div> : null}
          {promotionOn ? (
            <p className="mt-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">
              {locale === "en" ? <>🎁 <strong>Offer:</strong> <strong>{REWARD_PERCENT.TEXT}%</strong> off a plan for a detailed written review, <strong>{REWARD_PERCENT.VIDEO}%</strong> for a video review of up to 90 seconds. The coupon is added to your account as soon as you send your review.</> : <>🎁 <strong>Kampanya:</strong> kapsamlı yazılı yorumuna <strong>%{REWARD_PERCENT.TEXT}</strong>, en fazla 90 saniyelik video yorumuna <strong>%{REWARD_PERCENT.VIDEO}</strong> plan indirimi. Kupon yorumu gönderdiğin anda hesabına tanımlanır.</>}
            </p>
          ) : (
            <p className="mt-1 text-sm text-[color:var(--muted)]">{L("Deneyimini paylaş; yorumun incelendikten sonra sitede yayınlanır.", "Share your experience; your review is published on the site after it is checked.")}</p>
          )}
        </div>
        <SiteReviewForm defaultName={defaultDisplayName(user.name)} promotionOn={promotionOn} rewarded={rewarded} emailVerified={Boolean(user.emailVerifiedAt)} uploadsAvailable={videoUploadsAvailable()} />
        {siteReviews.length ? (
          <div className="dashboard-panel">
            <h3 className="font-bold">{L("Gönderdiğin yorumlar", "Reviews you sent")}</h3>
            <ul className="mt-3 divide-y divide-[color:var(--border)] text-sm">
              {siteReviews.map((r) => {
                const coupon = r.rewardCouponId ? couponById.get(r.rewardCouponId) : null;
                return (
                  <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                    <span>
                      {r.kind === "VIDEO" ? L("Video yorum", "Video review") : L("Yazılı yorum", "Written review")} · {r.createdAt.toLocaleDateString(intlLocale(locale))} ·{" "}
                      <strong>{(locale === "en" ? STATUS_LABEL_EN : STATUS_LABEL)[r.status]}</strong>
                      {r.status === "REJECTED" && r.rejectReason ? ` — ${r.rejectReason}` : ""}
                    </span>
                    {coupon ? (
                      <span className="text-xs">
                        Kupon <span className="select-all font-mono font-bold">{coupon.code}</span> (%{Number(coupon.value)}) —{" "}
                        {coupon.redemptionCount > 0 ? L("kullanıldı", "used") : !coupon.isActive ? L("iptal edildi", "cancelled") : coupon.expiresAt && coupon.expiresAt < new Date() ? L("süresi doldu", "expired") : <Link href="/planlar" className="underline">{L("plan seç", "choose a plan")}</Link>}
                      </span>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}
      </section>

      <h2 className="mt-10 text-xl font-extrabold">{L("Satın aldıklarını değerlendir", "Review what you bought")}</h2>
      <div className="mt-4 space-y-6">
        {products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[color:var(--border-strong)] px-5 py-10 text-center">
            <p className="font-bold text-[color:var(--foreground)]">{L("Henüz yorum yapabileceğiniz bir satın alımınız yok", "You have no purchases to review yet")}</p>
            <p className="mt-2 text-sm text-[color:var(--muted)]">{L("Bir kurs veya materyal satın aldığınızda burada yorum bırakabilirsiniz.", "When you buy a course or material, you can leave a review here.")}</p>
          </div>
        ) : (
          products.map((product) => {
            const existing = reviewByProductId.get(product.id);
            return (
              <section key={product.id} className="dashboard-panel">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-bold text-[color:var(--foreground)]">{product.title}</h2>
                  {existing ? (
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((v) => (
                        <Star key={v} size={16} className={existing.rating >= v ? "fill-[color:var(--warning)] text-[color:var(--warning)]" : "text-[color:var(--border-strong)]"} />
                      ))}
                    </div>
                  ) : null}
                </div>
                <ReviewForm action={upsertReviewAction.bind(null, product.id)} existingRating={existing?.rating} existingComment={existing?.comment} />
                {existing ? (
                  <form action={deleteReviewAction.bind(null, existing.id)} className="mt-2">
                    <button type="submit" className="ghost-button text-xs text-[color:var(--danger)]">Yorumu Sil</button>
                  </form>
                ) : null}
              </section>
            );
          })
        )}
      </div>
    </div>
  );
}
