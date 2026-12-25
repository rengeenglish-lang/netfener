import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { verifyPassword } from "../server/auth/password";
import { completeFirstLogin, firstPassword, importSchoolList } from "../server/services/school-roster.service";
import { STUDENT_LOGIN_DOMAIN } from "../lib/school-roster";

const target = new URL(process.env.DATABASE_URL!);
if (!["localhost", "127.0.0.1"].includes(target.hostname) || !target.pathname.endsWith("_test")) throw new Error("Requires an isolated localhost *_test database");

const made: string[] = [];
after(async () => {
  await db.user.deleteMany({ where: { OR: [{ id: { in: made } }, { createdByTeacherId: { in: made } }] } });
  await db.$disconnect();
});

test("first passwords share one readable pattern", () => {
  for (let i = 0; i < 50; i++) assert.match(firstPassword("AP CSP"), /^Csp-\d{4}[a-hj-km-np-z]{2}$/);
});

test("a school list becomes the owner's class: accounts, course, first passwords, no duplicates on a second run", async () => {
  const tag = randomUUID().slice(0, 6);
  const owner = await db.user.create({ data: { name: "Owner", email: `own-${tag}@example.test`, role: "SUPER_ADMIN" } });
  made.push(owner.id);
  const subject = await db.apSubject.findFirstOrThrow({ where: { isActive: true } });
  const csv = `Adı Soyadı,Grup,Veli 1 E-Posta Adresi\nZEYNEP ${tag.toUpperCase()},"AP CSP, AP Biology",veli@example.test\nMERT ${tag.toUpperCase()},AP CSP,\nNOT INCLUDED,AP Biology,`;

  const first = await importSchoolList(owner, { text: csv, group: "AP CSP", subjectId: subject.id });
  assert.equal(first.results.length, 2);
  assert.deepEqual(first.results.map((r) => r.status), ["created", "created"]);
  const course = await db.apCourse.findUniqueOrThrow({ where: { id: first.course.id }, include: { students: true } });
  assert.equal(course.teacherId, owner.id, "the owner is the teacher");
  assert.equal(course.students.length, 2);
  const z = first.results[0];
  const user = await db.user.findUniqueOrThrow({ where: { email: `${z.login}@${STUDENT_LOGIN_DOMAIN}` } });
  assert.equal(user.mustChangePassword, true);
  assert.ok(await verifyPassword(z.password!, user.password!));
  assert.deepEqual(z.parentEmails, ["veli@example.test"]);

  const again = await importSchoolList(owner, { text: csv, group: "AP CSP", subjectId: subject.id });
  assert.deepEqual(again.results.map((r) => [r.status, r.password]), [["exists", null], ["exists", null]]);
  assert.equal(again.course.id, first.course.id);
  const reset = await importSchoolList(owner, { text: csv, group: "AP CSP", subjectId: subject.id, resetPending: true });
  assert.deepEqual(reset.results.map((r) => r.status), ["reset", "reset"]);
  assert.equal(await db.user.count({ where: { createdByTeacherId: owner.id } }), 2);

  // First sign-in: own password and email are required, the given password is refused.
  const pw = reset.results[0].password!;
  await assert.rejects(completeFirstLogin(user.id, { email: "x@x.invalid", password: "Brand-new-1", confirm: "Brand-new-1" }), /own email/);
  await assert.rejects(completeFirstLogin(user.id, { email: `z-${tag}@example.test`, password: pw, confirm: pw }), /not the one/);
  await assert.rejects(completeFirstLogin(user.id, { email: `z-${tag}@example.test`, password: "Brand-new-1", confirm: "Brand-new-2" }), /not the same/);
  await assert.rejects(completeFirstLogin(user.id, { email: owner.email, password: "Brand-new-1", confirm: "Brand-new-1" }), /already has/);
  const done = await completeFirstLogin(user.id, { email: `Z-${tag}@Example.test`, password: "Brand-new-1", confirm: "Brand-new-1" });
  const after1 = await db.user.findUniqueOrThrow({ where: { id: user.id } });
  assert.equal(after1.email, done.email);
  assert.equal(after1.email, `z-${tag}@example.test`);
  assert.deepEqual([after1.mustChangePassword, after1.mustVerifyEmail, after1.emailVerifiedAt], [false, true, null]);
  assert.ok(await verifyPassword("Brand-new-1", after1.password!));
  await assert.rejects(completeFirstLogin(user.id, { email: `q-${tag}@example.test`, password: "Another-1", confirm: "Another-1" }), /already set/);
});
