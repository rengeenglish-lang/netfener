import Link from "next/link";
import { Check, Crown, Users } from "lucide-react";
import { formatTRY } from "@/lib/pricing";
import { FAMILY_TIER, PLAN_RANK, planCopy, type AnyPlanTier, type PlanTierCode } from "@/lib/plans";
import { buyPlanAction, chooseFreePlanAction } from "@/app/actions/plans";
import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import { FamilyGoldPicker } from "@/components/plans/FamilyGoldPicker";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

type PlanProduct = { id: string; title: string; planTier: AnyPlanTier | null; basePrice: unknown; salePrice: unknown };

/**
 * The three Deneme Sınavı plan cards, each with its own payment button. Shared by
 * /dashboard/mock-exam (where every student lands first) and the public /planlar page.
 */
export async function PlanCards({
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
  /** Gold sits in the same row as the other plans, so it is seen without scrolling. */
  familyActiveUntil?: Date | null;
}) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const plans = planCopy(locale);
  const byTier = new Map<AnyPlanTier, PlanProduct>(products.filter((p) => p.planTier).map((p) => [p.planTier!, p]));
  const tiers = (["BASLANGIC", "CIRAK", "UZMAN"] as const satisfies readonly PlanTierCode[]).filter((tier) => byTier.has(tier));

  if (tiers.length === 0) {
    return <p className="page-copy">{L("Planlar çok yakında satışta olacak.", "Plans will be on sale very soon.")}</p>;
  }

  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
      <article id="ucretsiz" className="relative flex h-full scroll-mt-24 flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_12px_35px_rgb(var(--shadow-rgb)/.07)]">
        <h3 className="text-2xl font-black">{L("Ücretsiz", "Free")}</h3>
        <p className="mt-1 text-sm text-[color:var(--muted)]">{plans.free.tagline}</p>
        <div className="mt-5">
          <p className="text-3xl font-black text-[color:var(--brand)]">0 ₺</p>
          <p className="text-xs text-[color:var(--muted)]">{L("Ömür boyu erişim", "Lifetime access")}</p>
        </div>
        <ul className="mt-6 space-y-3 text-sm">
          {plans.free.bullets.map((bullet) => (
            <li key={bullet} className="flex gap-2">
              <Check size={18} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" />
              <span>{bullet}</span>
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-7">
          {free === "choose" ? (
            <form action={chooseFreePlanAction}>
              <button type="submit" className="secondary-button w-full justify-center">{L("Ücretsiz planı seç", "Choose the free plan")}</button>
            </form>
          ) : free === "guest" ? (
            <Link href="/register?next=%2Fplanlar" className="secondary-button w-full justify-center">{L("Ücretsiz üye ol", "Sign up free")}</Link>
          ) : free === "current" ? (
            <p className="text-center text-xs font-bold text-emerald-700">{L("Ücretsiz plandasın", "You are on the free plan")}</p>
          ) : null}
        </div>
      </article>
      {tiers.map((tier) => {
        const product = byTier.get(tier)!;
        const copy = plans.cards[tier];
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
              <span className="absolute -top-3 left-6 rounded-full bg-[color:var(--brand)] px-3 py-1 text-[11px] font-black tracking-wide text-white">{L("EN ÇOK TERCİH EDİLEN", "MOST POPULAR")}</span>
            ) : null}
            {isCurrent ? (
              <span className="absolute -top-3 left-6 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-black tracking-wide text-white">MEVCUT PLANIN</span>
            ) : null}
            <div className="absolute right-4 top-4">
              <FavoriteButton productId={product.id} initial={favoriteIds.has(product.id)} title={L(`${plans.names[tier]} planı`, `${plans.names[tier]} plan`)} />
            </div>
            <div className="flex items-center gap-2 pr-12">
              {tier === "UZMAN" ? <Crown size={20} className="text-amber-500" aria-hidden="true" /> : null}
              <h3 className="text-2xl font-black">{plans.names[tier]}</h3>
              {/* Says which of the paid plans is the bigger one, so "Pro" vs "Premium" is never a guess. */}
              {tier === "CIRAK" ? <span className="rounded-full bg-[color:var(--canvas)] px-2 py-0.5 text-[11px] font-bold text-[color:var(--muted)]">{L("Orta paket", "Middle plan")}</span> : null}
              {tier === "UZMAN" ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-900">{L("En kapsamlı", "Most complete")}</span> : null}
            </div>
            <p className="mt-1 text-sm text-[color:var(--muted)]">{copy.tagline}</p>
            <div className="mt-5">
              {base > sale ? <p className="text-sm font-bold text-slate-400 line-through">{formatTRY(base)}</p> : null}
              <p className="text-3xl font-black text-[color:var(--brand)]">{formatTRY(sale)}<span className="text-base font-bold text-[color:var(--muted)]"> / ay</span></p>
              <p className="text-xs text-[color:var(--muted)]">{L("KDV dahil · aylık erişim; süreni istediğin ay uzatırsın", "VAT included · monthly access; extend whenever you like")}</p>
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
                  {isCurrent ? L("Süreyi Uzat", "Extend") : isLower ? L("Daha üst bir plana sahipsin", "You have a higher plan") : currentTier ? L("Planı Yükselt", "Upgrade") : L("Satın Al", "Buy")}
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

/** The Gold card: an add-on for several ESOL levels on one account, shown under the exam plans. */
export async function FamilyPlanCard({ products, activeUntil, favoriteIds = new Set<string>() }: { products: PlanProduct[]; activeUntil?: Date | null; favoriteIds?: Set<string> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const plans = planCopy(locale);
  const product = products.find((p) => p.planTier === FAMILY_TIER);
  if (!product) return null;
  const base = Number(product.basePrice);
  const sale = Number(product.salePrice);
  return (
    <article id="aile" className="relative flex h-full scroll-mt-24 flex-col rounded-3xl border-2 border-amber-300 bg-amber-50/60 p-6 shadow-[0_12px_35px_rgb(var(--shadow-rgb)/.07)]">
      {activeUntil ? (
        <span className="absolute -top-3 left-6 rounded-full bg-emerald-600 px-3 py-1 text-[11px] font-black tracking-wide text-white">{L("AKTİF", "ACTIVE")}</span>
      ) : (
        <span className="absolute -top-3 left-6 rounded-full bg-amber-500 px-3 py-1 text-[11px] font-black tracking-wide text-white">{L("AİLE VE ARKADAŞLAR", "FAMILY AND FRIENDS")}</span>
      )}
      <div className="absolute right-4 top-4"><FavoriteButton productId={product.id} initial={favoriteIds.has(product.id)} title="Gold" /></div>
      <div className="flex items-center gap-2 pr-12">
        <Users size={20} className="text-amber-600" aria-hidden="true" />
        <h3 className="text-2xl font-black">Gold <span className="text-base font-bold text-[color:var(--muted)]">{L("(Aile)", "(Family)")}</span></h3>
      </div>
      <p className="mt-1 text-sm text-[color:var(--muted)]">{plans.family.tagline}</p>
      <div className="mt-5">
        <FamilyGoldPicker pricePerPerson={sale} listPerPerson={base} buy={buyPlanAction.bind(null, product.id)} label={activeUntil ? L("Kişi ekle", "Add people") : L("Satın Al", "Buy")} />
      </div>
      <ul className="mt-6 space-y-3 text-sm">
        {plans.family.bullets.map((bullet) => (
          <li key={bullet} className="flex gap-2"><Check size={18} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" /><span>{bullet}</span></li>
        ))}
      </ul>
      {activeUntil ? <p className="mt-4 text-xs font-semibold text-emerald-700">{locale === "en" ? `Active until ${activeUntil.toLocaleDateString("en-GB", { timeZone: "Europe/Istanbul" })} · add people to extend it` : `${activeUntil.toLocaleDateString("tr-TR", { timeZone: "Europe/Istanbul" })} tarihine kadar aktif · kişi ekleyerek genişletebilirsin`}</p> : null}
      <p className="mt-4 text-xs text-[color:var(--muted)]">
        {L("Speaking Club katılımı, oturumların kaydedilip sosyal medyada paylaşılmasına onay vermeyi gerektirir:", "Joining Speaking Club requires agreeing that sessions are recorded and shared on social media:")}{" "}
        <Link href="/legal/speaking-club-katilim-kosullari" className="font-bold underline">{L("Speaking Club Katılım Koşulları", "Speaking Club Terms")}</Link>.
      </p>
    </article>
  );
}
