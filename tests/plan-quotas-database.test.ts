import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { monthRange, quota, quotaProblem } from "../server/services/plan-quotas.service";
import { canReadEbookOnline, claimEbookWithPlan } from "../server/services/ebooks.service";
import { NETFENER_EBOOKS } from "../lib/netfener-ebooks";

const target = new URL(process.env.DATABASE_URL!);
if (!["localhost", "127.0.0.1"].includes(target.hostname) || !target.pathname.endsWith("_test")) throw new Error("Requires an isolated localhost *_test database");

const users: string[] = [];
after(async () => {
  await db.user.deleteMany({ where: { id: { in: users } } });
  await db.$disconnect();
});

async function student(tier?: "BASLANGIC" | "CIRAK" | "UZMAN") {
  const user = await db.user.create({ data: { name: "Kota", email: `quota-${randomUUID()}@example.test`, role: "STUDENT" } });
  users.push(user.id);
  if (tier) await db.planSubscription.create({ data: { userId: user.id, tier, expiresAt: new Date(Date.now() + 30 * 86_400_000) } });
  return user;
}

test("allowances reset on the first of the month", () => {
  const { start, end } = monthRange(new Date("2026-12-31T23:30:00Z"));
  assert.equal(start.toISOString(), "2026-12-01T00:00:00.000Z");
  assert.equal(end.toISOString(), "2027-01-01T00:00:00.000Z");
});

test("Speaking Club: one session for life without a monthly plan, two days a month on Çırak", async () => {
  for (const tier of [undefined, "BASLANGIC"] as const) {
    const free = await student(tier);
    const q = await quota(free, "speakingClub");
    assert.deepEqual([q.limit, q.lifetime, q.remaining], [1, true, 1]);
    // A visit long ago still counts: the free allowance is for life.
    await db.speakingClubVisit.create({ data: { userId: free.id, day: new Date("2025-01-15T00:00:00Z") } });
    const after = await quota(free, "speakingClub");
    assert.equal(after.remaining, 0);
    assert.match(quotaProblem(after, "speakingClub") ?? "", /Ücretsiz plandaki/);
  }

  const cirak = await student("CIRAK");
  const now = new Date();
  const day = (d: number) => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), d));
  await db.speakingClubVisit.createMany({ data: [{ userId: cirak.id, day: day(1) }, { userId: cirak.id, day: day(2) }] });
  const q = await quota(cirak, "speakingClub");
  assert.deepEqual([q.limit, q.used, q.remaining, q.lifetime], [2, 2, 0, false]);
  assert.match(quotaProblem(q, "speakingClub") ?? "", /Bu ayki/);
});

test("the free plan has one live lesson for life and no writing check", async () => {
  const free = await student();
  const live = await quota(free, "liveLessons");
  assert.deepEqual([live.limit, live.lifetime], [1, true]);
  const writing = await quota(free, "writingChecks");
  assert.equal(writing.included, false);
});

test("Uzman reads two e-books a month online; Çırak none", async () => {
  const [one, two, three] = NETFENER_EBOOKS.map((b) => b.slug);
  const cirak = await student("CIRAK");
  assert.equal((await claimEbookWithPlan(cirak, one)).ok, false);

  const uzman = await student("UZMAN");
  assert.equal(await canReadEbookOnline(uzman.id, one), false);
  assert.equal((await claimEbookWithPlan(uzman, one)).ok, true);
  assert.equal((await claimEbookWithPlan(uzman, one)).ok, true, "the same book again uses nothing");
  assert.equal((await claimEbookWithPlan(uzman, two)).ok, true);
  if (three) assert.equal((await claimEbookWithPlan(uzman, three)).ok, false, "the third this month is refused");
  assert.equal(await canReadEbookOnline(uzman.id, one), true);

  // Reading stops when the plan ends.
  await db.planSubscription.updateMany({ where: { userId: uzman.id }, data: { expiresAt: new Date(Date.now() - 1000) } });
  assert.equal(await canReadEbookOnline(uzman.id, one), false);
});

test("staff are unlimited", async () => {
  const teacher = await db.user.create({ data: { name: "Öğretmen", email: `quota-${randomUUID()}@example.test`, role: "TEACHER" } });
  users.push(teacher.id);
  assert.equal((await quota(teacher, "writingChecks")).unlimited, true);
});
