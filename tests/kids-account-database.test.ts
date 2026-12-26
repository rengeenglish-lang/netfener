import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { createCodeAccount } from "../server/services/code-accounts.service";
import { isKidsOnlyAccount, kidsMayOpen } from "../server/services/kids-account.service";

const target = new URL(process.env.DATABASE_URL!);
if (!["localhost", "127.0.0.1"].includes(target.hostname) || !target.pathname.endsWith("_test")) throw new Error("Requires an isolated localhost *_test database");
process.env.AUTH_SECRET ||= "local-test-secret-for-code-hashing-0123456789";

const made: string[] = [];
after(async () => {
  await db.user.deleteMany({ where: { OR: [{ id: { in: made } }, { createdByTeacherId: { in: made } }] } });
  await db.$disconnect();
});

test("only-Cambridge accounts are kids accounts; anything else makes the main dashboard home", async () => {
  const tag = randomUUID().slice(0, 6);
  const owner = await db.user.create({ data: { name: "Owner", email: `own-k-${tag}@example.test`, role: "SUPER_ADMIN" } });
  made.push(owner.id);
  const subject = await db.apSubject.findFirstOrThrow({ where: { isActive: true } });
  const course = await db.apCourse.create({ data: { teacherId: owner.id, subjectId: subject.id, name: `K ${tag}` } });

  const kid = await createCodeAccount(owner, { name: "Kid One", role: "STUDENT", esolLevels: ["starters", "movers"] });
  const mixedAp = await createCodeAccount(owner, { name: "Kid Two", role: "STUDENT", esolLevels: ["flyers"], courseIds: [course.id] });
  const mixedExam = await createCodeAccount(owner, { name: "Kid Three", role: "STUDENT", esolLevels: ["flyers"], exams: ["IELTS"] });
  const nothing = await createCodeAccount(owner, { name: "Kid Four", role: "STUDENT" });
  made.push(kid.id, mixedAp.id, mixedExam.id, nothing.id);

  const check = (id: string, role = "STUDENT") => isKidsOnlyAccount({ id, role });
  assert.equal(await check(kid.id), true, "only Cambridge levels → kids account");
  assert.equal(await check(mixedAp.id), false, "Cambridge + AP → main dashboard");
  assert.equal(await check(mixedExam.id), false, "Cambridge + IELTS → main dashboard");
  assert.equal(await check(nothing.id), false, "no Cambridge level → main dashboard");
  assert.equal(await check(kid.id, "TEACHER"), false, "staff are never kids accounts");

  // Adding a non-kids exam later moves the kid to the main dashboard.
  await db.userExamInterest.create({ data: { userId: kid.id, examCode: "TOEFL", position: 0 } });
  assert.equal(await check(kid.id), false);
  // The ESOL interest itself is a kids material.
  await db.userExamInterest.deleteMany({ where: { userId: kid.id } });
  await db.userExamInterest.create({ data: { userId: kid.id, examCode: "ESOL", position: 0 } });
  assert.equal(await check(kid.id), true);
});

test("kids accounts may open only their report and account pages under the dashboard", () => {
  for (const p of ["/dashboard/cambridge-raporlarim", "/dashboard/profile", "/dashboard/cihazlar"]) assert.ok(kidsMayOpen(p), p);
  for (const p of ["/dashboard", "/dashboard/practice", "/dashboard/profiles", "/seviye-tespit", ""]) assert.equal(kidsMayOpen(p), false, p);
});
