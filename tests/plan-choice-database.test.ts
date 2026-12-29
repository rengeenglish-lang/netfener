import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { CHOOSE_PLAN_HREF, chooseFreePlan, hasChosenPlan, joinFreePlan } from "../server/services/plan-choice.service";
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

test("everyone is on the free plan: signing in or adding an exam never sends them to Planlar first", async () => {
  const user = await newMember();
  assert.equal(await hasChosenPlan(user), false);
  assert.notEqual(await studentLandingPath(user.id), CHOOSE_PLAN_HREF, "signing in puts them on the free plan");
  assert.equal(await hasChosenPlan({ ...user, planChosenAt: null }), true);
  const other = await newMember();
  await joinFreePlan(other);
  assert.equal(await hasChosenPlan({ ...other, planChosenAt: null }), true, "adding an exam puts them on the free plan");
  await chooseFreePlan(other.id);
});

test("an AP-track student without a Netfener exam keeps the AP-only dashboard", async () => {
  const user = await newMember();
  const subject = await db.apSubject.findFirst({ select: { id: true } });
  if (!subject) return;
  await db.userApExam.create({ data: { userId: user.id, subjectId: subject.id } });
  assert.equal(await studentLandingPath(user.id), "/dashboard/ap");
  assert.equal(await hasChosenPlan(user), false);
});

test("a paid plan counts as choosing; staff are never asked", async () => {
  const paid = await newMember();
  await db.planSubscription.create({ data: { userId: paid.id, tier: "CIRAK", expiresAt: new Date(Date.now() + 86_400_000) } });
  assert.equal(await hasChosenPlan(paid), true);
  const teacher = await db.user.create({ data: { name: "Öğretmen", email: `choice-${randomUUID()}@example.test`, role: "TEACHER" } });
  users.push(teacher.id);
  assert.equal(await hasChosenPlan(teacher), true);
});
