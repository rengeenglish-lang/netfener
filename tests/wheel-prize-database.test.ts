import { test, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { confirmWheelPrize, enterWheel, PRIZE_RULES, wheelClaim } from "../server/services/wheel.service";
import { redeemFreePass, validateCouponForOrder } from "../server/services/coupons.service";
import { addMarketingContact } from "../server/services/hubspot.service";
import { renderWheelPrizeEmail } from "../lib/email/templates";

const url = new URL(process.env.DATABASE_URL!);
if (!["127.0.0.1", "localhost"].includes(url.hostname) || !url.pathname.endsWith("_test")) throw new Error("Requires isolated local *_test database");
after(async () => db.$disconnect());

test("every wheel prize has a rule", async () => {
  const { WHEEL_PRIZES } = await import("../lib/wheel-prizes");
  for (const prize of WHEEL_PRIZES) assert.ok(PRIZE_RULES[prize.id], prize.id);
});

test("a spin's prize becomes one personal code, and the claim link applies it once", async () => {
  const tag = randomUUID().slice(0, 8);
  await enterWheel(`wheel-${tag}@example.test`, null, "en");
  const entry = await db.wheelEntry.findUniqueOrThrow({ where: { email: `wheel-${tag}@example.test` } });
  assert.equal(entry.locale, "en");
  assert.ok(entry.claimToken && entry.claimToken.length >= 20);
  await confirmWheelPrize(entry.id);
  await confirmWheelPrize(entry.id); // runs again without making a second code
  const after1 = await db.wheelEntry.findUniqueOrThrow({ where: { id: entry.id } });
  assert.match(after1.couponCode ?? "", /^CARK-[0-9A-F]{8}$/);
  assert.equal(await db.coupon.count({ where: { description: { startsWith: "Çark ödülü" }, code: after1.couponCode! } }), 1);

  const claim = await wheelClaim(entry.claimToken!);
  assert.ok(claim?.usable);
  const rule = PRIZE_RULES[entry.prize];
  assert.equal(claim!.freePass, rule.kind === "FREE_PASS");
  const coupon = await db.coupon.findUniqueOrThrow({ where: { code: after1.couponCode! } });
  assert.equal(coupon.maxRedemptions, 1);
  assert.ok(coupon.expiresAt && coupon.expiresAt > new Date());
  assert.equal(await wheelClaim("not-a-real-token-at-all-xx"), null);
});

test("prize codes: a discount works at checkout, a free pass gives plan access once", async () => {
  const tag = randomUUID().slice(0, 8);
  const user = await db.user.create({ data: { name: "Winner", email: `win-${tag}@example.test` } });
  const discount = await db.wheelEntry.create({ data: { email: `d-${tag}@example.test`, prize: "discount-30", consentAt: new Date(), claimToken: `tokd${tag}xxxxxxxxxxxxxxxx` } });
  const pass = await db.wheelEntry.create({ data: { email: `p-${tag}@example.test`, prize: "free-1-month", consentAt: new Date(), claimToken: `tokp${tag}xxxxxxxxxxxxxxxx` } });
  await confirmWheelPrize(discount.id);
  await confirmWheelPrize(pass.id);
  const dCode = (await db.wheelEntry.findUniqueOrThrow({ where: { id: discount.id } })).couponCode!;
  const pCode = (await db.wheelEntry.findUniqueOrThrow({ where: { id: pass.id } })).couponCode!;

  const checked = await validateCouponForOrder(dCode, 1000, user.id, [{ category: "MEMBERSHIP" as never, unitPrice: 1000, quantity: 1 }]);
  assert.equal(checked.ok, true);

  const redeemed = await redeemFreePass(user.id, pCode);
  assert.equal(redeemed.ok, true);
  if (redeemed.ok) assert.equal(redeemed.days, 30);
  assert.equal((await redeemFreePass(user.id, pCode)).ok, false);
  assert.equal((await wheelClaim(`tokp${tag}xxxxxxxxxxxxxxxx`))?.usable, false, "used up");
});

test("HubSpot: creates the contact, treats 'already there' as done, reports failures, needs a token", async () => {
  const calls: { url: string; body: string; auth: string }[] = [];
  const fake = (status: number) => (async (url: string, init: RequestInit) => {
    calls.push({ url, body: String(init.body), auth: String((init.headers as Record<string, string>).authorization) });
    return new Response("{}", { status });
  }) as unknown as typeof fetch;
  delete process.env.HUBSPOT_ACCESS_TOKEN;
  assert.equal(await addMarketingContact("a@example.test", fake(201)), false);
  assert.equal(calls.length, 0);
  process.env.HUBSPOT_ACCESS_TOKEN = "test-token";
  assert.equal(await addMarketingContact("a@example.test", fake(201)), true);
  assert.equal(await addMarketingContact("a@example.test", fake(409)), true);
  assert.equal(await addMarketingContact("a@example.test", fake(500)), false);
  assert.equal(calls[0].url, "https://api.hubapi.com/crm/v3/objects/contacts");
  assert.equal(calls[0].auth, "Bearer test-token");
  assert.deepEqual(JSON.parse(calls[0].body), { properties: { email: "a@example.test", lifecyclestage: "subscriber" } });
  delete process.env.HUBSPOT_ACCESS_TOKEN;
});

test("the prize email carries the code, the expiry and the claim link, in either language", () => {
  const input = { prizeTitle: "%30 indirim", code: "CARK-ABCD1234", claimUrl: "https://netfener.com/cark/odul?t=xyz", expiresAt: new Date("2027-01-19T12:00:00Z"), freePass: false, siteUrl: "https://netfener.com" };
  const tr = renderWheelPrizeEmail(input, "tr");
  assert.match(tr.subject, /Netfener ödülün/);
  assert.ok(tr.text.includes("CARK-ABCD1234") && tr.html.includes("https://netfener.com/cark/odul?t=xyz"));
  assert.match(tr.text, /İndirimimi uygula/);
  const en = renderWheelPrizeEmail({ ...input, prizeTitle: "1 month of free access", freePass: true }, "en");
  assert.match(en.subject, /Your Netfener prize/);
  assert.match(en.text, /Claim my free access/);
});
