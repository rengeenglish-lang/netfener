import { isAdmin } from "@/lib/roles";
import type { Metadata } from "next";
import Link from "next/link";
import { Star } from "lucide-react";
import { forbidden } from "next/navigation";
import { requireStaff } from "@/server/auth/context";
import { db } from "@/server/db";
import { listSiteReviewsForAdmin, reviewPromotionOn, videoUploadsAvailable } from "@/server/services/site-reviews.service";
import { ReviewVideo } from "@/components/site-reviews/SiteReviewCard";
import { PromotionToggle, ReviewModeration } from "@/components/site-reviews/AdminReviewActions";
import { REWARD_PERCENT, TEXT_REWARD_MIN_CHARS, VIDEO_MAX_SECONDS } from "@/lib/site-reviews";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Yorumlar", "Reviews") };
}

const TABS = [
  { status: "PENDING", label: "Onay bekleyen", en: "Awaiting approval" },
  { status: "APPROVED", label: "Yayında", en: "Published" },
  { status: "REJECTED", label: "Reddedilen", en: "Rejected" },
] as const;

export default async function AdminReviewsPage({ searchParams }: { searchParams: Promise<{ durum?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  if (!isAdmin((await requireStaff()).role)) forbidden();
  const { durum } = await searchParams;
  const status = TABS.find((t) => t.status === durum)?.status ?? "PENDING";
  const [reviews, promotionOn, counts] = await Promise.all([
    listSiteReviewsForAdmin(status),
    reviewPromotionOn(),
    db.siteReview.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const count = (s: string) => counts.find((c) => c.status === s)?._count._all ?? 0;
  const couponIds = reviews.flatMap((r) => (r.rewardCouponId ? [r.rewardCouponId] : []));
  const coupons = new Map((couponIds.length ? await db.coupon.findMany({ where: { id: { in: couponIds } } }) : []).map((c) => [c.id, c]));

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">{L("Yönetim", "Admin")}</p>
        <h1 className="page-title">{L("Öğrenci yorumları", "Student reviews")}</h1>
        <p className="page-copy">{L("Yorumlar siz onaylayana kadar sitede görünmez. Onaylananlar ana sayfada ve /yorumlar sayfasında yayınlanır.", "Reviews don’t appear on the site until you approve them. Approved ones are published on the homepage and on /yorumlar.")}</p>
      </div>

      <section className="dashboard-panel flex flex-wrap items-center justify-between gap-4">
        <div className="text-sm">
          <p className="font-extrabold">{L("Ödüllü yorum kampanyası", "Review reward campaign")}: {promotionOn ? <span className="text-emerald-700">{L("AÇIK", "ON")}</span> : <span className="text-[color:var(--muted)]">{L("KAPALI", "OFF")}</span>}</p>
          <p className="mt-1 text-[color:var(--muted)]">
            {L(`Açıkken: en az ${TEXT_REWARD_MIN_CHARS} karakterlik yazılı yorum → %${REWARD_PERCENT.TEXT}, yayın izinli, en fazla ${VIDEO_MAX_SECONDS} saniyelik video yorum → %${REWARD_PERCENT.VIDEO} plan kuponu (kişiye özel, tek kullanım, 90 gün). Kupon gönderimde verilir; reddedilen yorumun kullanılmamış kuponu iptal olur.`, `While on: a written review of at least ${TEXT_REWARD_MIN_CHARS} characters → ${REWARD_PERCENT.TEXT}%, a video review of up to ${VIDEO_MAX_SECONDS} seconds with permission to publish → ${REWARD_PERCENT.VIDEO}% plan coupon (personal, single use, 90 days). The coupon is given on sending; a rejected review’s unused coupon is cancelled.`)}
          </p>
          {!videoUploadsAvailable() ? <p className="mt-1 text-amber-700">{L("Video yükleme bu ortamda kapalı (R2 ayarları yok); öğrenciler bağlantı paylaşabilir.", "Video upload is off here (no R2 settings); students can share a link.")}</p> : null}
        </div>
        <PromotionToggle on={promotionOn} />
      </section>

      <nav className="flex flex-wrap gap-2" aria-label={L("Yorum durumu", "Review status")}>
        {TABS.map((t) => (
          <Link
            key={t.status}
            href={`/admin/yorumlar?durum=${t.status}`}
            aria-current={t.status === status ? "page" : undefined}
            className={`rounded-full px-4 py-2 text-sm font-bold ${t.status === status ? "bg-[color:var(--brand)] text-white" : "border border-[color:var(--border)]"}`}
          >
            {L(t.label, t.en)} ({count(t.status)})
          </Link>
        ))}
      </nav>

      {reviews.length === 0 ? <p className="text-sm text-[color:var(--muted)]">{L("Bu bölümde yorum yok.", "No reviews in this section.")}</p> : null}
      <div className="grid gap-5 lg:grid-cols-2">
        {reviews.map((r) => {
          const coupon = r.rewardCouponId ? coupons.get(r.rewardCouponId) : null;
          return (
            <article key={r.id} className="dashboard-panel space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-extrabold">
                    {r.displayName} <span className="text-xs font-normal text-[color:var(--muted)]">({r.user.name} · {r.user.email})</span>
                  </p>
                  <p className="text-xs text-[color:var(--muted)]">
                    {r.kind === "VIDEO" ? "Video" : L("Yazılı", "Written")} · {r.createdAt.toLocaleString(intlLocale(locale))} {r.examCode ? `· ${r.examCode}` : ""} {r.featured ? L("· ⭐ Öne çıkan", "· ⭐ Featured") : ""}
                  </p>
                </div>
                <span className="flex" aria-label={`${r.rating} / 5`}>
                  {[1, 2, 3, 4, 5].map((v) => (
                    <Star key={v} size={14} aria-hidden="true" className={r.rating >= v ? "fill-[color:var(--warning)] text-[color:var(--warning)]" : "text-[color:var(--border-strong)]"} />
                  ))}
                </span>
              </div>
              {r.kind === "VIDEO" ? <ReviewVideo review={r} /> : null}
              {r.body ? <p className="whitespace-pre-line text-sm">{r.body}</p> : null}
              {r.kind === "VIDEO" ? (
                <p className="text-xs text-[color:var(--muted)]">
                  {L("Süre", "Length")}: {r.videoSeconds !== null ? L(`${r.videoSeconds} sn`, `${r.videoSeconds} s`) : L(`bağlantı — ${VIDEO_MAX_SECONDS} saniyeyi geçmediğini kontrol edin`, `link — check it is no longer than ${VIDEO_MAX_SECONDS} seconds`)} · {L("Yayın izni", "Permission to publish")}: {r.usageConsentAt ? L(`verildi (${r.usageConsentAt.toLocaleString("tr-TR")})`, `given (${r.usageConsentAt.toLocaleString("en-GB")})`) : L("yok", "none")}
                </p>
              ) : null}
              <p className="text-xs">
                {L("Ödül", "Reward")}:{" "}
                {coupon
                  ? `${coupon.code} · ${L(`%${Number(coupon.value)}`, `${Number(coupon.value)}%`)} · ${coupon.redemptionCount > 0 ? L("kullanıldı", "used") : coupon.isActive ? L("aktif", "active") : L("iptal", "cancelled")}`
                  : L("yok", "none")}
              </p>
              {r.status === "REJECTED" && r.rejectReason ? <p className="text-xs text-[color:var(--danger)]">{L("Red nedeni", "Reason for rejection")}: {r.rejectReason}</p> : null}
              <ReviewModeration id={r.id} status={r.status} featured={r.featured} />
            </article>
          );
        })}
      </div>
    </div>
  );
}
