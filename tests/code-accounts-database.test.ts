import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { hashLoginCode, newLoginCode, normalizeLoginCode } from "../server/auth/login-code";
import { accountForLoginCode, createCodeAccount, listCodeAccounts, regenerateLoginCode, setCodeAccountActive, CODE_ACCOUNT_DOMAIN } from "../server/services/code-accounts.service";
import { requestPasswordReset } from "../server/services/account-email.service";

const target = new URL(process.env.DATABASE_URL!);
if (!["localhost", "127.0.0.1"].includes(target.hostname) || !target.pathname.endsWith("_test")) throw new Error("Requires an isolated localhost *_test database");
process.env.AUTH_SECRET ||= "local-test-secret-for-code-hashing-0123456789";

const made: string[] = [];
after(async () => {
  await db.user.deleteMany({ where: { OR: [{ id: { in: made } }, { createdByTeacherId: { in: made } }] } });
  await db.$disconnect();
});

test("codes are readable, typed loosely, and stored only as a keyed hash", () => {
  for (let i = 0; i < 50; i++) assert.match(newLoginCode(), /^[2346789ACDEFGHJKMNPQRTUVWXYZ]{4}-[2346789ACDEFGHJKMNPQRTUVWXYZ]{4}$/);
  assert.equal(normalizeLoginCode(" k7mq 4xpa "), "K7MQ4XPA");
  assert.equal(hashLoginCode("k7mq-4xpa"), hashLoginCode("K7MQ4XPA"));
  assert.equal(hashLoginCode("short"), null);
  assert.notEqual(hashLoginCode("K7MQ4XPA"), "K7MQ4XPA");
});

test("a code account signs in with its code only; a new code or switching it off stops the old code", async () => {
  const tag = randomUUID().slice(0, 6);
  const owner = await db.user.create({ data: { name: "Owner", email: `own-${tag}@example.test`, role: "SUPER_ADMIN" } });
  made.push(owner.id);
  const subject = await db.apSubject.findFirstOrThrow({ where: { isActive: true } });
  const course = await db.apCourse.create({ data: { teacherId: owner.id, subjectId: subject.id, name: `Class ${tag}` } });

  await assert.rejects(createCodeAccount(owner, { name: " ", role: "STUDENT" }), /name/);
  const a = await createCodeAccount(owner, { name: "  Deniz   Kod  ", role: "STUDENT", courseId: course.id });
  assert.equal(a.name, "Deniz Kod");
  const row = await db.user.findUniqueOrThrow({ where: { id: a.id }, include: { apCourseSeats: true } });
  assert.deepEqual([row.adminManaged, row.password, row.email.endsWith(`@${CODE_ACCOUNT_DOMAIN}`), row.apCourseSeats.length], [true, null, true, 1]);
  assert.ok(row.loginCodeHash && !row.loginCodeHash.includes(normalizeLoginCode(a.code)), "the sign-in hash does not hold the code");
  assert.ok(row.loginCodeSealed && !row.loginCodeSealed.includes(normalizeLoginCode(a.code)), "the viewable copy is encrypted");
  assert.equal((await listCodeAccounts()).find((x) => x.id === a.id)?.code, a.code, "the Super Admin can view the code any time");

  assert.equal((await accountForLoginCode(a.code.toLowerCase().replace("-", " ")))?.id, a.id, "loose typing works");
  assert.equal(await accountForLoginCode("ZZZZ-ZZZZ"), null);

  const b = await regenerateLoginCode(a.id);
  assert.notEqual(b.code, a.code);
  assert.equal(await accountForLoginCode(a.code), null, "old code stops working");
  assert.equal((await accountForLoginCode(b.code))?.id, a.id);
  assert.equal((await listCodeAccounts()).find((x) => x.id === a.id)?.code, b.code, "the list shows the new code");

  await setCodeAccountActive(a.id, false);
  assert.equal(await accountForLoginCode(b.code), null, "switched off");
  await setCodeAccountActive(a.id, true);
  assert.equal((await accountForLoginCode(b.code))?.id, a.id);

  // No self-service: a password reset is never issued for a code account.
  await requestPasswordReset(row.email);
  assert.equal(await db.authToken.count({ where: { userId: a.id, kind: "PASSWORD_RESET" } }), 0);

  const teacher = await createCodeAccount(owner, { name: "Öğretmen Kod", role: "TEACHER" });
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: teacher.id } })).role, "TEACHER");
  await assert.rejects(regenerateLoginCode(owner.id), /not found/, "only code accounts");
});

test("a code student can be put into several AP courses, Netfener exams and Cambridge levels at once", async () => {
  const tag = randomUUID().slice(0, 6);
  const owner = await db.user.create({ data: { name: "Owner", email: `own2-${tag}@example.test`, role: "SUPER_ADMIN" } });
  made.push(owner.id);
  const [s1, s2] = await db.apSubject.findMany({ where: { isActive: true }, take: 2 });
  const c1 = await db.apCourse.create({ data: { teacherId: owner.id, subjectId: s1.id, name: `C1 ${tag}` } });
  const c2 = await db.apCourse.create({ data: { teacherId: owner.id, subjectId: s2.id, name: `C2 ${tag}` } });

  await assert.rejects(createCodeAccount(owner, { name: "X Y", role: "STUDENT", exams: ["NOPE"] }), /Unknown exam/);
  await assert.rejects(createCodeAccount(owner, { name: "X Y", role: "STUDENT", esolLevels: ["moon"] }), /Cambridge/);
  const other = await db.user.create({ data: { name: "Other", email: `oth-${tag}@example.test`, role: "TEACHER" } });
  made.push(other.id);
  const foreign = await db.apCourse.create({ data: { teacherId: other.id, subjectId: s1.id, name: `F ${tag}` } });
  await assert.rejects(createCodeAccount(owner, { name: "X Y", role: "STUDENT", courseIds: [foreign.id] }), /Course not found/, "only the owner's courses");

  const a = await createCodeAccount(owner, { name: "Ela Çok", role: "STUDENT", courseIds: [c1.id, c2.id], exams: ["TOEFL", "IELTS"], esolLevels: ["flyers"] });
  const row = await db.user.findUniqueOrThrow({ where: { id: a.id }, include: { apCourseSeats: true, apExams: true, examInterests: { orderBy: { position: "asc" } }, savedTests: true } });
  assert.equal(row.apCourseSeats.length, 2);
  assert.equal(row.apExams.length, 2);
  assert.deepEqual(row.examInterests.map((e) => e.examCode), ["IELTS", "TOEFL"], "site order");
  assert.deepEqual(row.savedTests.map((t) => t.ref), ["cambridge:flyers"]);
  const listed = (await listCodeAccounts()).find((x) => x.id === a.id)!;
  assert.deepEqual(listed.courses, [`C1 ${tag}`, `C2 ${tag}`, "IELTS", "TOEFL", "Cambridge A2 Flyers"]);

  const t = await createCodeAccount(owner, { name: "Öğretmen İki", role: "TEACHER", exams: ["IELTS"], courseIds: [c1.id] });
  assert.equal(await db.userExamInterest.count({ where: { userId: t.id } }), 0, "teachers get no exams");
});
