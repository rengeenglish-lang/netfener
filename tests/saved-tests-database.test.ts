import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { listSavedTests, removeSavedTest, saveTest, savedTestRefs } from "../server/services/saved-tests.service";
import { redeemFreePass, validateCouponForOrder } from "../server/services/coupons.service";
import { getPlanAccess } from "../server/services/plans.service";
import { savedTestState } from "../lib/saved-tests";

const target = new URL(process.env.DATABASE_URL!);
if (!["localhost", "127.0.0.1"].includes(target.hostname) || !target.pathname.endsWith("_test")) throw new Error("Requires an isolated localhost *_test database");

const users: string[] = [];
const coupons: string[] = [];

after(async () => {
  await db.user.deleteMany({ where: { id: { in: users } } });
  await db.coupon.deleteMany({ where: { id: { in: coupons } } });
  await db.$disconnect();
});

async function student() {
  const user = await db.user.create({ data: { name: "Testlerim", email: `testlerim-${randomUUID()}@example.test`, role: "STUDENT" } });
  users.push(user.id);
  return user;
}

async function passCoupon(data: { passDays: number; passTier?: "BASLANGIC" | "CIRAK" | "UZMAN"; maxRedemptions?: number }) {
  const coupon = await db.coupon.create({ data: { code: `PASS-${randomUUID().slice(0, 8).toUpperCase()}`, type: "FREE_PASS", value: 0, ...data } });
  coupons.push(coupon.id);
  return coupon;
}

test("Ekle adds a test once, Testlerim lists it, and it can be taken off again", async () => {
  const user = await student();
  await saveTest(user.id, "deneme:42");
  await saveTest(user.id, "deneme:42");
  await saveTest(user.id, "cambridge:flyers-2");
  await assert.rejects(saveTest(user.id, "deneme:999"));
  const list = await listSavedTests(user.id);
  assert.deepEqual(list.map((t) => t.ref).sort(), ["cambridge:flyers-2", "deneme:42"]);
  assert.deepEqual([...(await savedTestRefs(user.id))].sort(), ["cambridge:flyers-2", "deneme:42"]);
  await removeSavedTest(user.id, "deneme:42");
  assert.deepEqual((await listSavedTests(user.id)).map((t) => t.ref), ["cambridge:flyers-2"]);
});

test("a free pass opens premium tests for its days, once per account", async () => {
  const user = await student();
  await saveTest(user.id, "deneme:42");
  const [deneme] = await listSavedTests(user.id);
  assert.equal(savedTestState(deneme, (await getPlanAccess(user)).can("MOCK_EXAMS")), "plan", "locked before the pass");

  const coupon = await passCoupon({ passDays: 7 });
  const result = await redeemFreePass(user.id, coupon.code.toLowerCase());
  assert.ok(result.ok);
  assert.equal(result.days, 7);
  assert.equal(result.tier, "CIRAK");
  const days = (result.expiresAt.getTime() - Date.now()) / 86_400_000;
  assert.ok(days > 6.9 && days <= 7, `about 7 days (${days})`);
  assert.equal(savedTestState(deneme, (await getPlanAccess(user)).can("MOCK_EXAMS")), "open", "open with the pass");

  const again = await redeemFreePass(user.id, coupon.code);
  assert.ok(!again.ok && /zaten/.test(again.message));
  assert.equal((await db.coupon.findUniqueOrThrow({ where: { id: coupon.id } })).redemptionCount, 1);
});

test("a free pass respects its use limit and is not a checkout discount", async () => {
  const coupon = await passCoupon({ passDays: 3, passTier: "BASLANGIC", maxRedemptions: 1 });
  const first = await student();
  const second = await student();
  assert.ok((await redeemFreePass(first.id, coupon.code)).ok);
  const late = await redeemFreePass(second.id, coupon.code);
  assert.ok(!late.ok && /limiti/.test(late.message));
  assert.equal(await db.planSubscription.count({ where: { userId: second.id } }), 0);

  const atCheckout = await validateCouponForOrder(coupon.code, 500, first.id);
  assert.ok(!atCheckout.ok && /Testlerim/.test(atCheckout.message));
  const unknown = await redeemFreePass(first.id, "NO-SUCH-CODE");
  assert.ok(!unknown.ok);
});
