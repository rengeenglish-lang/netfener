import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { addEsolLevel, addedEsolLevelsOf, esolLevelsOf, hasAddedEsolLevel, moveToNextEsolLevel } from "../server/services/esol.service";
import { getActivePlan, getFamilyPlan } from "../server/services/plans.service";
import { studentLandingPath } from "../server/services/exam-subsite.service";
import { saveTest } from "../server/services/saved-tests.service";

const target = new URL(process.env.DATABASE_URL!);
if (!["localhost", "127.0.0.1"].includes(target.hostname) || !target.pathname.endsWith("_test")) throw new Error("Requires an isolated localhost *_test database");

const users: string[] = [];
after(async () => {
  await db.user.deleteMany({ where: { id: { in: users } } });
  await db.$disconnect();
});

async function student() {
  const user = await db.user.create({ data: { name: "ESOL", email: `esol-${randomUUID()}@example.test`, role: "STUDENT", planChosenAt: new Date() } });
  users.push(user.id);
  return user;
}

const inAYear = () => new Date(Date.now() + 365 * 86_400_000);

test("without an Aile planı: one level, then a move to the next level replaces it", async () => {
  const user = await student();
  assert.deepEqual(await addEsolLevel(user, "starters"), { kind: "add" });
  await saveTest(user.id, "cambridge:starters-3");
  assert.deepEqual(await addEsolLevel(user, "flyers"), { kind: "one-level", current: "starters", next: "movers" });
  assert.deepEqual(await esolLevelsOf(user.id), ["starters"], "the second level was not added");

  assert.equal(await moveToNextEsolLevel(user.id), "movers");
  assert.deepEqual(await esolLevelsOf(user.id), ["movers"], "Starters (set and single test) made way for Movers");
});

test("with an Aile planı several levels sit side by side, and the exam plan is untouched", async () => {
  const user = await student();
  await db.planSubscription.create({ data: { userId: user.id, tier: "AILE", expiresAt: inAYear() } });
  await db.planSubscription.create({ data: { userId: user.id, tier: "CIRAK", expiresAt: inAYear() } });
  assert.ok(await getFamilyPlan(user.id));
  assert.equal((await getActivePlan(user.id))?.tier, "CIRAK", "the Aile planı never replaces the exam plan");

  assert.deepEqual(await addEsolLevel(user, "starters"), { kind: "add" });
  assert.deepEqual(await addEsolLevel(user, "movers"), { kind: "add" });
  assert.deepEqual(await esolLevelsOf(user.id), ["starters", "movers"]);
});

test("a student with an ESOL level lands in Çocuk Alanı after signing in", async () => {
  const user = await student();
  assert.equal(await studentLandingPath(user.id), "/dashboard");
  await addEsolLevel(user, "key");
  assert.equal(await studentLandingPath(user.id), "/cocuk");
});

test("Add upgrades a legacy bookmark to the whole level before access opens", async () => {
  const user = await student();
  await saveTest(user.id, "cambridge:starters-3");
  assert.deepEqual(await addedEsolLevelsOf(user.id), []);
  assert.equal(await hasAddedEsolLevel(user.id, "starters"), false);
  assert.deepEqual(await addEsolLevel(user, "starters"), { kind: "already" });
  assert.deepEqual(await addedEsolLevelsOf(user.id), ["starters"]);
  assert.equal(await hasAddedEsolLevel(user.id, "starters"), true);
  assert.equal(await hasAddedEsolLevel(user.id, "movers"), false);
});
