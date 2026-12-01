/** Efsane Aralık 2026 uses Türkiye's calendar; the end instant is exclusive. */
export const DECEMBER_PROMOTION = {
  id: "efsane-aralik-2026",
  name: "EFSANE ARALIK",
  percent: 90,
  startsAt: "2026-12-01T00:00:00+03:00",
  endsAt: "2027-01-01T00:00:00+03:00",
} as const;

export const PLAN_STANDARD_PRICES = { BASLANGIC: 2600, CIRAK: 5000, UZMAN: 9000 } as const;

type Amount = number | string | { toString(): string };
type ProductPrice = { category?: string; planTier?: string | null; basePrice: Amount; salePrice: Amount };

export function isDecemberPromotion(now: Date | number = new Date()) {
  const instant = Number(now);
  return instant >= Date.parse(DECEMBER_PROMOTION.startsAt) && instant < Date.parse(DECEMBER_PROMOTION.endsAt);
}

function amountMinor(amount: Amount) {
  const number = Number(amount);
  const minor = Math.round(number * 100);
  if (!Number.isFinite(number) || number < 0 || !Number.isSafeInteger(minor)) throw new Error("Geçerli ürün fiyatı gerekiyor.");
  return minor;
}

/** Positive paid items remain payable even when their discounted price rounds below one kuruş. */
export function decemberAmountMinor(standardAmountMinor: number, now: Date | number = new Date()) {
  if (!Number.isSafeInteger(standardAmountMinor) || standardAmountMinor < 0) throw new Error("Geçerli ürün fiyatı gerekiyor.");
  if (!isDecemberPromotion(now) || standardAmountMinor === 0) return standardAmountMinor;
  return Math.max(1, Math.round(standardAmountMinor / 10));
}

/**
 * Applies once to list prices, never again to an already discounted cart snapshot.
 * Existing free resources and better sale prices remain available at their existing price.
 * This calculates merchandise only: shipping is calculated separately and is not discounted.
 */
export function decemberProductPrice(product: ProductPrice, now: Date | number = new Date()) {
  const inDecember = isDecemberPromotion(now);
  const planPrice = inDecember && product.category === "PLAN" && product.planTier && Object.hasOwn(PLAN_STANDARD_PRICES, product.planTier)
    ? PLAN_STANDARD_PRICES[product.planTier as keyof typeof PLAN_STANDARD_PRICES]
    : undefined;
  const regularMinor = amountMinor(planPrice ?? product.salePrice);
  const listMinor = Math.max(amountMinor(planPrice ?? product.basePrice), regularMinor);
  const active = inDecember && regularMinor > 0 && listMinor > 0;
  const priceMinor = active ? Math.min(regularMinor, decemberAmountMinor(listMinor, now)) : regularMinor;
  return {
    active,
    listPrice: listMinor / 100,
    price: priceMinor / 100,
    discount: (listMinor - priceMinor) / 100,
    percent: listMinor > 0 ? Math.round((listMinor - priceMinor) / listMinor * 100) : 0,
  };
}
