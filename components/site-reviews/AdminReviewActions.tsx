"use client";

import { useState, useTransition } from "react";
import { approveSiteReviewAction, featureSiteReviewAction, rejectSiteReviewAction, toggleReviewPromotionAction } from "@/app/actions/site-reviews";
import { t } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

export function PromotionToggle({ on }: { on: boolean }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => start(() => toggleReviewPromotionAction(!on))}
      className={on ? "secondary-button text-sm" : "primary-button text-sm"}
    >
      {pending ? L("Kaydediliyor…", "Saving…") : on ? L("Kampanyayı durdur", "Stop the campaign") : L("Kampanyayı başlat", "Start the campaign")}
    </button>
  );
}

export function ReviewModeration({ id, status, featured }: { id: string; status: "PENDING" | "APPROVED" | "REJECTED"; featured: boolean }) {
  const locale = useLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [rejecting, setRejecting] = useState(false);
  const [pending, start] = useTransition();
  return (
    <div className="flex flex-wrap items-center gap-2">
      {status !== "APPROVED" ? (
        <button type="button" disabled={pending} onClick={() => start(() => approveSiteReviewAction(id))} className="primary-button text-sm">{L("Onayla ve yayınla", "Approve and publish")}</button>
      ) : (
        <button type="button" disabled={pending} onClick={() => start(() => featureSiteReviewAction(id, !featured))} className="secondary-button text-sm">
          {featured ? L("Öne çıkarmayı kaldır", "Stop featuring") : L("Ana sayfada öne çıkar", "Feature on the homepage")}
        </button>
      )}
      {status !== "REJECTED" ? (
        rejecting ? (
          <form action={(form) => start(() => rejectSiteReviewAction(id, form))} className="flex flex-wrap items-center gap-2">
            <input name="reason" placeholder={L("Neden (öğrenciye gösterilir)", "Reason (shown to the student)")} className="auth-input !min-h-9 text-sm" />
            <button type="submit" disabled={pending} className="secondary-button text-sm text-[color:var(--danger)]">{L("Reddet", "Reject")}</button>
            <button type="button" onClick={() => setRejecting(false)} className="ghost-button text-sm">{L("Vazgeç", "Cancel")}</button>
          </form>
        ) : (
          <button type="button" onClick={() => setRejecting(true)} className="ghost-button text-sm text-[color:var(--danger)]">{status === "APPROVED" ? L("Yayından kaldır", "Unpublish") : L("Reddet", "Reject")}</button>
        )
      ) : null}
    </div>
  );
}
