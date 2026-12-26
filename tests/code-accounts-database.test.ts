import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { hashLoginCode, newLoginCode, normalizeLoginCode } from "../server/auth/login-code";
import { accountForLoginCode, createCodeAccount, regenerateLoginCode, setCodeAccountActive, CODE_ACCOUNT_DOMAIN } from "../server/services/code-accounts.service";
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
  assert.ok(row.loginCodeHash && !row.loginCodeHash.includes(normalizeLoginCode(a.code)), "the code itself is not stored");

  assert.equal((await accountForLoginCode(a.code.toLowerCase().replace("-", " ")))?.id, a.id, "loose typing works");
  assert.equal(await accountForLoginCode("ZZZZ-ZZZZ"), null);

  const b = await regenerateLoginCode(a.id);
  assert.notEqual(b.code, a.code);
  assert.equal(await accountForLoginCode(a.code), null, "old code stops working");
  assert.equal((await accountForLoginCode(b.code))?.id, a.id);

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
