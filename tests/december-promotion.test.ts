import { test } from "node:test";
import assert from "node:assert/strict";
import { decemberAmountMinor, decemberProductPrice, isDecemberPromotion } from "../lib/december-promotion";
import { planIncludesLiveLessons } from "../lib/plan-purchase-access";

const during = new Date("2026-12-15T12:00:00+03:00");
test("December discount starts and ends at Istanbul midnight, with no annual recurrence", () => {
  assert.equal(isDecemberPromotion(Date.parse("2026-11-30T20:59:59.999Z")), false);
  assert.equal(isDecemberPromotion(Date.parse("2026-11-30T21:00:00Z")), true);
  assert.equal(isDecemberPromotion(Date.parse("2026-12-31T20:59:59.999Z")), true);
  assert.equal(isDecemberPromotion(Date.parse("2026-12-31T21:00:00Z")), false);
  assert.equal(isDecemberPromotion(new Date("2027-12-15T12:00:00+03:00")), false);
});

test("approved plan prices are authoritative and discount once to 260, 500 and 900 TL", () => {
  for (const [tier, list, due] of [["BASLANGIC", 2600, 260], ["CIRAK", 5000, 500], ["UZMAN", 9000, 900]] as const) {
    const product = { category: "PLAN", planTier: tier, basePrice: "599.00", salePrice: "449.00" };
    assert.deepEqual(decemberProductPrice(product, during), { active: true, listPrice: list, price: due, discount: list - due, percent: 90 });
    const after = new Date("2027-01-01T00:00:00+03:00");
    assert.equal(decemberProductPrice({ ...product, basePrice: list, salePrice: list }, after).price, list);
    assert.equal(decemberProductPrice(product, after).price, 449); // Future admin prices remain authoritative outside this offer.
  }
});

test("catalog categories receive list-price discounts without stacking or charging free content", () => {
  for (const category of ["BOOK", "STUDY_PACKAGE", "TRANSLATION_SUPPORT"]) {
    assert.equal(decemberProductPrice({ category, basePrice: 1000, salePrice: 800 }, during).price, 100);
  }
  assert.equal(decemberProductPrice({ basePrice: 1000, salePrice: 50 }, during).price, 50);
  assert.equal(decemberProductPrice({ basePrice: 1000, salePrice: 0 }, during).price, 0);
  assert.equal(decemberProductPrice({ basePrice: 1000, salePrice: 800 }, new Date("2027-01-01Z")).price, 800);
});

test("live teaching stays at its normal sale price, including mixed and miscategorised courses", () => {
  const base = { basePrice: 1000, salePrice: 800 };
  for (const product of [
    { ...base, category: "PREP_GROUP" },
    { ...base, category: "MOCK_CAMP" },
    { ...base, category: "STUDY_PACKAGE", course: { deliveryFormat: "LIVE_ONLY" } },
    { ...base, category: "BOOK", course: { deliveryFormat: "HYBRID" } },
    { ...base, category: "STUDY_PACKAGE", course: { deliveryFormat: "RECORDED_ONLY", _count: { liveSessions: 1 } } },
    { ...base, category: "STUDY_PACKAGE", course: { deliveryFormat: "RECORDED_ONLY", isSpeakingClub: true } },
  ]) {
    const quote = decemberProductPrice(product, during);
    assert.equal(quote.price, 800);
    assert.equal(quote.active, false);
  }
  const recorded = decemberProductPrice({ ...base, category: "PREP_GROUP", course: { deliveryFormat: "RECORDED_ONLY", _count: { liveSessions: 0 } } }, during);
  assert.equal(recorded.price, 100);
  assert.equal(recorded.active, true);
});

test("new digital Uzman purchases exclude live perks while existing purchase terms are preserved", () => {
  const offer = { id: "efsane-aralik-2026", liveLessonsExcluded: true };
  assert.equal(planIncludesLiveLessons("UZMAN", { promotion: offer }), false);
  // Eligibility depends on the immutable purchase terms, even after the campaign ends.
  assert.equal(planIncludesLiveLessons("UZMAN", { promotion: { ...offer, quotedAt: "2026-12-01T03:00:00Z" } }), false);
  assert.equal(planIncludesLiveLessons("UZMAN", null), true);
  assert.equal(planIncludesLiveLessons("UZMAN", { promotion: { id: offer.id } }), true);
  assert.equal(planIncludesLiveLessons("UZMAN", { promotion: { id: "another-offer", liveLessonsExcluded: true } }), true);
  assert.equal(planIncludesLiveLessons("CIRAK", null), false);
  assert.equal(planIncludesLiveLessons("BASLANGIC", { promotion: offer }), false);
});

test("commercial amounts round to kuruş and never turn a paid product into a free order", () => {
  assert.equal(decemberAmountMinor(49900, during), 4990);
  assert.equal(decemberAmountMinor(199000, during), 19900);
  assert.equal(decemberAmountMinor(1999, during), 200);
  assert.equal(decemberAmountMinor(1, during), 1);
  assert.equal(decemberAmountMinor(0, during), 0);
  assert.equal(decemberAmountMinor(49900, new Date("2027-01-01Z")), 49900);
  assert.throws(() => decemberAmountMinor(-1, during));
  assert.throws(() => decemberProductPrice({ basePrice: "bad", salePrice: 100 }, during));
});
