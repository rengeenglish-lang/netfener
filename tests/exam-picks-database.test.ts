import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { decideExamAdd } from "../lib/exam-picks";
import { addExam, myExamKeys, replaceExam } from "../server/services/exam-picks.service";
import { addEsolLevel, switchToEsolLevel } from "../server/services/esol.service";

const target = new URL(process.env.DATABASE_URL!);
if (!["localhost", "127.0.0.1"].includes(target.hostname) || !target.pathname.endsWith("_test")) throw new Error("Requires an isolated localhost *_test database");

const users: string[] = [];
after(async () => {
  await db.user.deleteMany({ where: { id: { in: users } } });
  await db.$disconnect();
});

async function student(family = false) {
  const user = await db.user.create({ data: { name: "Sınav", email: `exams-${randomUUID()}@example.test`, role: "STUDENT" } });
  users.push(user.id);
  if (family) await db.planSubscription.create({ data: { userId: user.id, tier: "AILE", expiresAt: new Date(Date.now() + 86_400_000) } });
  return user;
}

test("the one-exam rule", () => {
  assert.deepEqual(decideExamAdd([], "IELTS", false), { kind: "add" });
  assert.deepEqual(decideExamAdd(["IELTS"], "IELTS", false), { kind: "already" });
  assert.deepEqual(decideExamAdd(["ESOL"], "YDS", false), { kind: "one-exam", current: "ESOL" });
  assert.deepEqual(decideExamAdd(["IELTS", "ESOL"], "YDS", true), { kind: "add" });
});

test("without an Aile planı: one exam, swapping replaces it (ESOL included)", async () => {
  const user = await student();
  assert.deepEqual(await addExam(user, "IELTS"), { kind: "add" });
  assert.deepEqual(await addExam(user, "YDS"), { kind: "one-exam", current: "IELTS" });
  await replaceExam(user.id, "YDS");
  assert.deepEqual(await myExamKeys(user.id), ["YDS"]);

  // ESOL counts as the one exam too.
  assert.deepEqual(await addEsolLevel(user, "starters"), { kind: "other-exam", current: "YDS" });
  await switchToEsolLevel(user.id, "starters");
  assert.deepEqual(await myExamKeys(user.id), ["ESOL"]);
  assert.deepEqual(await addExam(user, "TOEFL"), { kind: "one-exam", current: "ESOL" });
  await replaceExam(user.id, "TOEFL");
  assert.deepEqual(await myExamKeys(user.id), ["TOEFL"], "the ESOL level left with the swap");
});

test("with an Aile planı several exams sit side by side", async () => {
  const user = await student(true);
  for (const code of ["IELTS", "YDS", "YOKDIL_FEN"] as const) assert.deepEqual(await addExam(user, code), { kind: "add" });
  assert.deepEqual(await addEsolLevel(user, "movers"), { kind: "add" });
  assert.deepEqual(await myExamKeys(user.id), ["IELTS", "YDS", "YOKDIL_FEN", "ESOL"]);
});
