import Link from "next/link";
import { Check, Crown, Users } from "lucide-react";
import { formatTRY } from "@/lib/pricing";
import { FAMILY_CARD_COPY, FAMILY_TIER, FREE_CARD_COPY, PLAN_CARD_COPY, PLAN_NAMES, PLAN_RANK, type AnyPlanTier, type PlanTierCode } from "@/lib/plans";
import { buyPlanAction, chooseFreePlanAction } from "@/app/actions/plans";
import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import { FamilyGoldPicker } from "@/components/plans/FamilyGoldPicker";

type PlanProduct = { id: string; title: string; planTier: AnyPlanTier | null; basePrice: unknown; salePrice: unknown };

/**
 * The three Deneme Sınavı plan cards, each with its own payment button. Shared by
 * /dashboard/mock-exam (where every student lands first) and the public /planlar page.
 */
export function PlanCards({
  products,
  currentTier,
  currentExpiresAt,
  favoriteIds = new Set<string>(),
  free = "hidden",
  familyActiveUntil,
}: {
  products: PlanProduct[];
  currentTier: PlanTierCode | null;
  currentExpiresAt?: Date | null;
  favoriteIds?: Set<string>;
  /** Ücretsiz card action: a guest registers, a member who has not picked a plan picks it, "current" shows a badge. */
  free?: "guest" | "choose" | "current" | "hidden";
  /** Family / Friends sits in the same row as the other plans, so it is seen without scrolling. */
  familyActiveUntil?: Date | null;
}) {
  const byTier = new Map<AnyPlanTier, PlanProduct>(products.filter((p) => p.planTier).map((p) => [p.planTier!, p]));
  const tiers = (["BASLANGIC", "CIRAK", "UZMAN"] as const satisfies readonly PlanTierCode[]).filter((tier) => byTier.has(tier));

  if (tiers.length === 0) {
    return <p className="page-copy">Planlar çok yakında satışta olacak.</p>;
  }

  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
      <article id="ucretsiz" className="relative flex h-full scroll-mt-24 flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_12px_35px_rgb(var(--shadow-rgb)/.07)]">
        <h3 className="text-2xl font-black">Ücretsiz</h3>
        <p className="mt-1 text-sm text-[color:var(--muted)]">{FREE_CARD_COPY.tagline}</p>
        <div className="mt-5">
          <p className="text-3xl font-black text-[color:var(--brand)]">0 ₺</p>
          <p className="text-xs text-[color:var(--muted)]">Ömür boyu erişim</p>
        </div>
        <ul className="mt-6 space-y-3 text-sm">
          {FREE_CARD_COPY.bullets.map((bullet) => (
            <li key={bullet} className="flex gap-2">
              <Check size={18} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" />
              <span>{bullet}</span>
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-7">
          {free === "choose" ? (
            <form action={chooseFreePlanAction}>
              <button type="submit" className="secondary-button w-full justify-center">Ücretsiz planı seç</button>
            </form>
          ) : free === "guest" ? (
            <Link href="/register?next=%2Fplanlar" className="secondary-button w-full justify-center">Ücretsiz üye ol</Link>
          ) : free === "current" ? (
            <p className="text-center text-xs font-bold text-emerald-700">Ücretsiz plandasın</p>
          ) : null}
        </div>
      </article>
      {tiers.map((tier) => {
        const product = byTier.get(tier)!;
        const copy = PLAN_CARD_COPY[tier];
        const isCurrent = currentTier === tier;
        const isLower = currentTier ? PLAN_RANK[tier] < PLAN_RANK[currentTier] : false;
        const featured = tier === "CIRAK";
        const base = Number(product.basePrice);
        const sale = Number(product.salePrice);
        return (
          <article
            key={tier}
            id={tier === "CIRAK" ? "pro" : tier === "UZMAN" ? "premium" : tier.toLowerCase()}
            className={`relative flex h-full flex-col rounded-3xl border bg-white p-6 shadow-[0_12px_35px_rgb(var(--shadow-rgb)/.07)] ${
              isCurrent ? "border-2 border-emerald-500" : featured ? "border-2 border-[color:var(--brand)]" : "border-slate-200"
            }`}
          >
            {featured && !isCurrent ? (
              <span className="absolute -top-3 left-6 rounded-full bg-[color:var(--brand)] px-3 py-1 text-[11px] font-black tracking-wide text-white">EN ÇOK TERCİH EDİLEN</span>
            ) : null}
            {isCurrent ? (
              <span className="absolute -top-3 left-6 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-black tracking-wide text-white">MEVCUT PLANIN</span>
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
              {base > sale ? <p className="text-sm font-bold text-slate-400 line-through">{formatTRY(base)}</p> : null}
              <p className="text-3xl font-black text-[color:var(--brand)]">{formatTRY(sale)}<span className="text-base font-bold text-[color:var(--muted)]"> / ay</span></p>
              <p className="text-xs text-[color:var(--muted)]">KDV dahil · aylık erişim; süreni istediğin ay uzatırsın</p>
            </div>
            <ul className="mt-6 space-y-3 text-sm">
              {copy.bullets.map((bullet) => (
                <li key={bullet} className="flex gap-2">
                  <Check size={18} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-7">
              {isCurrent && currentExpiresAt ? (
                <p className="mb-3 text-xs font-semibold text-emerald-700">
                  {currentExpiresAt.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })} tarihine kadar aktif
                </p>
              ) : null}
              <form action={buyPlanAction.bind(null, product.id)}>
                <button type="submit" className={`${featured || isCurrent ? "primary-button" : "secondary-button"} w-full justify-center`} disabled={isLower}>
                  {isCurrent ? "Süreyi Uzat" : isLower ? "Daha üst bir plana sahipsin" : currentTier ? "Planı Yükselt" : "Satın Al"}
                </button>
              </form>
            </div>
          </article>
        );
      })}
      <FamilyPlanCard products={products} activeUntil={familyActiveUntil} favoriteIds={favoriteIds} />
    </div>
  );
}

/** The Family / Friends card: an add-on for several ESOL levels on one account, shown under the exam plans. */
export function FamilyPlanCard({ products, activeUntil, favoriteIds = new Set<string>() }: { products: PlanProduct[]; activeUntil?: Date | null; favoriteIds?: Set<string> }) {
  const product = products.find((p) => p.planTier === FAMILY_TIER);
  if (!product) return null;
  const base = Number(product.basePrice);
  const sale = Number(product.salePrice);
  return (
    <article id="aile" className="relative flex h-full scroll-mt-24 flex-col rounded-3xl border-2 border-amber-300 bg-amber-50/60 p-6 shadow-[0_12px_35px_rgb(var(--shadow-rgb)/.07)]">
      {activeUntil ? (
        <span className="absolute -top-3 left-6 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-black tracking-wide text-white">AKTİF</span>
      ) : (
        <span className="absolute -top-3 left-6 rounded-full bg-amber-500 px-3 py-1 text-[11px] font-black tracking-wide text-white">AİLE VE ARKADAŞLAR</span>
      )}
      <div className="absolute right-4 top-4"><FavoriteButton productId={product.id} initial={favoriteIds.has(product.id)} title="Family / Friends" /></div>
      <div className="flex items-center gap-2 pr-12">
        <Users size={20} className="text-amber-600" aria-hidden="true" />
        <h3 className="text-2xl font-black">Family / Friends</h3>
      </div>
      <p className="mt-1 text-sm text-[color:var(--muted)]">{FAMILY_CARD_COPY.tagline}</p>
      <div className="mt-5">
        <FamilyGoldPicker pricePerPerson={sale} listPerPerson={base} buy={buyPlanAction.bind(null, product.id)} label={activeUntil ? "Kişi ekle" : "Satın Al"} />
      </div>
      <ul className="mt-6 space-y-3 text-sm">
        {FAMILY_CARD_COPY.bullets.map((bullet) => (
          <li key={bullet} className="flex gap-2"><Check size={18} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" /><span>{bullet}</span></li>
        ))}
      </ul>
      {activeUntil ? <p className="mt-4 text-xs font-semibold text-emerald-700">{activeUntil.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })} tarihine kadar aktif · kişi ekleyerek genişletebilirsin</p> : null}
      <p className="mt-4 text-xs text-[color:var(--muted)]">
        Speaking Club katılımı, oturumların kaydedilip sosyal medyada paylaşılmasına onay vermeyi gerektirir:{" "}
        <Link href="/legal/speaking-club-katilim-kosullari" className="font-bold underline">Speaking Club Katılım Koşulları</Link>.
      </p>
    </article>
  );
}
