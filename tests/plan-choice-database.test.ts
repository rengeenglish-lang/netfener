import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { CHOOSE_PLAN_HREF, chooseFreePlan, hasChosenPlan } from "../server/services/plan-choice.service";
import { studentLandingPath } from "../server/services/exam-subsite.service";

const target = new URL(process.env.DATABASE_URL!);
if (!["localhost", "127.0.0.1"].includes(target.hostname) || !target.pathname.endsWith("_test")) throw new Error("Requires an isolated localhost *_test database");

const users: string[] = [];
after(async () => {
  await db.user.deleteMany({ where: { id: { in: users } } });
  await db.$disconnect();
});

async function newMember() {
  const user = await db.user.create({ data: { name: "Yeni", email: `choice-${randomUUID()}@example.test`, role: "STUDENT" } });
  users.push(user.id);
  return user;
}

test("a new member picks a plan before adding anything; the Ücretsiz plan counts", async () => {
  const user = await newMember();
  assert.equal(await hasChosenPlan(user), false);
  assert.equal(await studentLandingPath(user.id), CHOOSE_PLAN_HREF, "they land on Planlar after signing in");
  await chooseFreePlan(user.id);
  assert.equal(await hasChosenPlan({ ...user, planChosenAt: null }), true);
  assert.notEqual(await studentLandingPath(user.id), CHOOSE_PLAN_HREF);
});

test("a paid plan counts as choosing; staff are never asked", async () => {
  const paid = await newMember();
  await db.planSubscription.create({ data: { userId: paid.id, tier: "CIRAK", expiresAt: new Date(Date.now() + 86_400_000) } });
  assert.equal(await hasChosenPlan(paid), true);
  const teacher = await db.user.create({ data: { name: "Öğretmen", email: `choice-${randomUUID()}@example.test`, role: "TEACHER" } });
  users.push(teacher.id);
  assert.equal(await hasChosenPlan(teacher), true);
});
