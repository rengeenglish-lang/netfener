import { test, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { backfillHubspot, confirmWheelPrize, enterWheel, hubspotBackfillStatus, PRIZE_RULES, wheelClaim } from "../server/services/wheel.service";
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
  const entry = await db.wheelEntry.findFirstOrThrow({ where: { email: `wheel-${tag}@example.test` } });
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

test("re-spins: members spin again, but not on an unused code or a wheel plan with more than 5 days left", async () => {
  const { wheelEligibility, isWheelCode, WheelError } = await import("../server/services/wheel.service");
  const tag = randomUUID().slice(0, 8);
  const member = await db.user.create({ data: { name: "Member", email: `member-${tag}@example.test` } });

  // A guest typing a member's email is sent to sign in.
  await assert.rejects(enterWheel(member.email, null, "tr", null), (e: unknown) => e instanceof WheelError && /giriş yap/.test(e.message));

  // The free plan (no subscription) never blocks.
  assert.deepEqual(await wheelEligibility(member.id), { ok: true });

  // First spin as a member; until the code is used, no second spin.
  await enterWheel("ignored@example.test", null, "tr", { id: member.id, email: member.email });
  const entry = await db.wheelEntry.findFirstOrThrow({ where: { userId: member.id } });
  assert.equal(entry.email, member.email, "a member always spins with the account email");
  await confirmWheelPrize(entry.id);
  const blocked = await wheelEligibility(member.id);
  assert.equal(blocked.ok, false);
  assert.equal(!blocked.ok && blocked.reason, "unused-code");
  await assert.rejects(enterWheel("", null, "tr", { id: member.id, email: member.email }), /Kullanmadığın/);

  // Use the code: a won free pass is a plan from the wheel.
  const coupon = await db.coupon.findUniqueOrThrow({ where: { code: (await db.wheelEntry.findUniqueOrThrow({ where: { id: entry.id } })).couponCode! } });
  assert.ok(isWheelCode(coupon.code));
  let expiresAt: Date;
  if (coupon.type === "FREE_PASS") {
    const r = await redeemFreePass(member.id, coupon.code);
    assert.ok(r.ok);
    expiresAt = r.ok ? r.expiresAt : new Date();
  } else {
    // A discount prize: mark it used and give a plan "paid" with it.
    await db.coupon.update({ where: { id: coupon.id }, data: { redemptionCount: 1 } });
    const sub = await db.planSubscription.create({ data: { userId: member.id, tier: "UZMAN", startsAt: new Date(), expiresAt: new Date(Date.now() + 30 * 86_400_000) } });
    await db.couponPassRedemption.create({ data: { couponId: coupon.id, userId: member.id, subscriptionId: sub.id } });
    expiresAt = sub.expiresAt;
  }
  const waiting = await wheelEligibility(member.id);
  assert.equal(!waiting.ok && waiting.reason, "wheel-plan");
  if (!waiting.ok && waiting.reason === "wheel-plan") assert.equal(waiting.from.getTime(), expiresAt.getTime() - 5 * 86_400_000);
  await assert.rejects(enterWheel("", null, "tr", { id: member.id, email: member.email }), /Planın çarktan geldi/);
  // Four days before the end, spinning is open again.
  assert.deepEqual(await wheelEligibility(member.id, new Date(expiresAt.getTime() - 4 * 86_400_000)), { ok: true });

  // A plan that did not come from the wheel never blocks.
  const other = await db.user.create({ data: { name: "Payer", email: `payer-${tag}@example.test` } });
  await db.planSubscription.create({ data: { userId: other.id, tier: "UZMAN", startsAt: new Date(), expiresAt: new Date(Date.now() + 90 * 86_400_000) } });
  assert.deepEqual(await wheelEligibility(other.id), { ok: true });
});

test("HubSpot backfill: sends each unsent entrant once, marks them, and does nothing without a token", async () => {
  const tag = randomUUID().slice(0, 8);
  const emails = [`bf1-${tag}@example.test`, `bf2-${tag}@example.test`];
  await db.wheelEntry.updateMany({ where: { hubspotSyncedAt: null }, data: { hubspotSyncedAt: new Date() } }); // isolate from other tests
  await db.wheelEntry.createMany({ data: [
    { email: emails[0], prize: "discount-15", consentAt: new Date() },
    { email: emails[0].toUpperCase(), prize: "discount-15", consentAt: new Date() }, // same person, two spins
    { email: emails[1], prize: "discount-15", consentAt: new Date() },
  ] });
  delete process.env.HUBSPOT_ACCESS_TOKEN;
  assert.deepEqual(await backfillHubspot(), { configured: false, sent: 0, failed: 0, remaining: 2 });
  assert.equal((await hubspotBackfillStatus()).pending, 2);

  process.env.HUBSPOT_ACCESS_TOKEN = "test-token";
  const sentTo: string[] = [];
  const fake = (async (_url: string, init: RequestInit) => {
    const email = JSON.parse(String(init.body)).properties.email as string;
    sentTo.push(email);
    return new Response("{}", { status: email === emails[1] && sentTo.length === 2 ? 500 : 201 });
  }) as unknown as typeof fetch;
  assert.deepEqual(await backfillHubspot(150, fake), { configured: true, sent: 1, failed: 1, remaining: 1 });
  assert.equal(await db.wheelEntry.count({ where: { email: { equals: emails[0], mode: "insensitive" }, hubspotSyncedAt: null } }), 0, "both spins of the same person are marked");
  assert.deepEqual(await backfillHubspot(150, fake), { configured: true, sent: 1, failed: 0, remaining: 0 }, "the failed one is retried");
  assert.deepEqual(sentTo, [emails[0], emails[1], emails[1]], "nobody is sent twice once HubSpot has them");
  assert.deepEqual(await backfillHubspot(150, fake), { configured: true, sent: 0, failed: 0, remaining: 0 });
  delete process.env.HUBSPOT_ACCESS_TOKEN;
  await db.wheelEntry.deleteMany({ where: { email: { in: [...emails, emails[0].toUpperCase()] } } });
});
