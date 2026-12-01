import { Check, Crown } from "lucide-react";
import { formatTRY } from "@/lib/pricing";
import { PLAN_CARD_COPY, PLAN_NAMES, PLAN_RANK, type PlanTierCode } from "@/lib/plans";
import { decemberProductPrice } from "@/lib/december-promotion";
import { PlanPurchaseButton } from "./PlanPurchaseButton";
import type { CampaignAttribution } from "@/lib/acquisition";
import { FavoriteButton } from "@/components/favorites/FavoriteButton";

type PlanProduct = { id: string; title: string; planTier: PlanTierCode | null; basePrice: unknown; salePrice: unknown };

/**
 * The three Deneme Sınavı plan cards, each with its own payment button. Shared by
 * /dashboard/mock-exam (where every student lands first) and the public /planlar page.
 */
export function PlanCards({
  products,
  currentTier,
  currentExpiresAt,
  currentLivePerksIncluded,
  favoriteIds = new Set<string>(),
  campaign = null,
}: {
  products: PlanProduct[];
  currentTier: PlanTierCode | null;
  currentExpiresAt?: Date | null;
  currentLivePerksIncluded?: boolean;
  favoriteIds?: Set<string>;
  campaign?: CampaignAttribution | null;
}) {
  const byTier = new Map(products.filter((p) => p.planTier).map((p) => [p.planTier!, p]));
  const pricingTime = new Date();
  const tiers = (["BASLANGIC", "CIRAK", "UZMAN"] as const).filter((tier) => byTier.has(tier));

  if (tiers.length === 0) {
    return <p className="page-copy">Planlar çok yakında satışta olacak.</p>;
  }

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {tiers.map((tier) => {
        const product = byTier.get(tier)!;
        const isCurrent = currentTier === tier;
        const isLower = currentTier ? PLAN_RANK[tier] < PLAN_RANK[currentTier] : false;
        const featured = tier === "CIRAK";
        const pricing = decemberProductPrice({ category: "PLAN", planTier: tier, basePrice: Number(product.basePrice), salePrice: Number(product.salePrice) }, pricingTime);
        const excludesLiveClasses = pricing.active && tier === "UZMAN";
        const copy = excludesLiveClasses ? {
          tagline: "Dijital hazırlığını kapsamlı araçlarla sürdür",
          bullets: ["Çırak paketindeki tüm dijital içerikler", "Tüm deneme sınavlarına erişim", "Konu anlatımı erişimi", "Pratik sorulara erişim", "Ek materyaller ücretsiz", "4 aylık erişim"],
        } : PLAN_CARD_COPY[tier];
        const base = pricing.listPrice;
        const sale = pricing.price;
        return (
          <article
            key={tier}
            className={`relative flex h-full flex-col rounded-3xl border bg-white p-6 shadow-[0_12px_35px_rgb(var(--shadow-rgb)/.07)] ${
              isCurrent ? "border-2 border-emerald-500" : featured ? "border-2 border-[color:var(--brand)]" : "border-slate-200"
            }`}
          >
            {featured && !isCurrent ? (
              <span className="absolute -top-3 left-6 rounded-full bg-[color:var(--brand)] px-3 py-1 text-[11px] font-black tracking-wide text-white">EN ÇOK TERCİH EDİLEN</span>
            ) : null}
            {isCurrent ? (
              <span className="absolute -top-3 left-6 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-black tracking-wide text-white">MEVCUT SEVİYEN</span>
            ) : null}
            <div className="absolute right-4 top-4">
              <FavoriteButton productId={product.id} initial={favoriteIds.has(product.id)} title={`${PLAN_NAMES[tier]} planı`} />
            </div>
            <div className="flex items-center gap-2 pr-12">
              {tier === "UZMAN" ? <Crown size={20} className="text-amber-500" aria-hidden="true" /> : null}
              <h3 className="text-2xl font-black">{PLAN_NAMES[tier]}</h3>
            </div>
            <p className="mt-1 text-sm text-[color:var(--muted)]">{copy.tagline}</p>
            <div className="mt-5">
              {pricing.active ? <p className="mb-2 w-fit rounded-full bg-amber-100 px-3 py-1 text-xs font-black text-amber-900">EFSANE ARALIK · %90 İNDİRİM</p> : null}
              {base > sale ? <p className="text-xs text-slate-500">Liste fiyatı <del className="font-bold">{formatTRY(base)}</del></p> : null}
              <p className="text-3xl font-black text-[color:var(--brand)]">{formatTRY(sale)}</p>
              <p className="text-xs text-[color:var(--muted)]">KDV dahil · tek seferlik ödeme</p>
            </div>
            <ul className="mt-6 space-y-3 text-sm">
              {copy.bullets.map((bullet) => (
                <li key={bullet} className="flex gap-2">
                  <Check size={18} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
            {excludesLiveClasses ? <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm font-bold text-amber-900">Kampanyalı Uzman planına canlı dersler dahil değildir.</p> : null}
            <div className="mt-auto pt-7">
              {isCurrent && tier === "UZMAN" && currentLivePerksIncluded === false ? <p className="mb-3 text-xs font-bold text-amber-800">Mevcut kampanyalı Uzman planına canlı dersler dahil değildir.</p> : null}
              {isCurrent && excludesLiveClasses && currentLivePerksIncluded === true ? <p className="mb-3 text-xs text-slate-600">Mevcut planındaki canlı ders hakları korunur; bu kampanyalı satın alma ek canlı ders hakkı içermez.</p> : null}
              {isCurrent && currentExpiresAt ? (
                <p className="mb-3 text-xs font-semibold text-emerald-700">
                  {currentExpiresAt.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })} tarihine kadar aktif
                </p>
              ) : null}
              <PlanPurchaseButton productId={product.id} planName={PLAN_NAMES[tier]} price={sale} promotion={pricing.active} excludesLiveClasses={excludesLiveClasses} campaign={campaign} className={`${featured || isCurrent ? "primary-button" : "secondary-button"} w-full justify-center`} disabled={isLower} label={isCurrent ? "Süreyi Uzat" : isLower ? "Daha üst bir plana sahipsin" : currentTier ? "Planı Yükselt" : "Planı Seç"} />
            </div>
          </article>
        );
      })}
    </div>
  );
}
