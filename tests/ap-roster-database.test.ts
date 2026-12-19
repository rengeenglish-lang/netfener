import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { announceNewMock, createMock, addQuestion, setMockStatus, startAttempt } from "../server/services/ap.service";
import { createStudentAccounts, myCreatedStudents, resendStudentVerification } from "../server/services/ap-roster.service";
import { verifyPassword } from "../server/auth/password";

const users: string[] = [];
after(async () => {
  await db.apMock.deleteMany({ where: { ownerTeacherId: { in: users } } });
  await db.user.deleteMany({ where: { OR: [{ id: { in: users } }, { createdByTeacherId: { in: users } }] } });
  await db.$disconnect();
});
async function account(role: "STUDENT" | "TEACHER" | "ADMIN") {
  const user = await db.user.create({ data: { name: `${role.toLowerCase()} test`, email: `roster-${randomUUID()}@example.test`, role } });
  users.push(user.id);
  return user;
}
const tag = randomUUID().slice(0, 8);
const fakeDns = async (domain: string) => (domain === "nomail.example" ? "no" as const : "yes" as const);
const brokenDns = async () => "no" as const;

test("a teacher creates accounts; existing addresses and dead domains are skipped", async () => {
  const [teacher, other, student] = await Promise.all([account("TEACHER"), account("TEACHER"), account("STUDENT")]);
  await assert.rejects(createStudentAccounts(student, { text: "A,a@x.com,Secret-123", subjectIds: [] }, fakeDns));
  const list = [`Ayşe,ayse-${tag}@school.example,Secret-123`, `Ali,ali-${tag}@nomail.example,Secret-123`, `Old,${student.email},Secret-123`, `Can,can-${tag}@school.example`].join("\n");
  const out = await createStudentAccounts(teacher, { text: list, defaultPassword: "Shared-pass-1", subjectIds: ["ap-biology"] }, fakeDns);
  assert.deepEqual(out.errors, []);
  assert.deepEqual(out.results.map((r) => r.status), ["created", "bad-domain", "exists", "created"]);

  const ayse = await db.user.findUniqueOrThrow({ where: { email: `ayse-${tag}@school.example` }, include: { apExams: true } });
  assert.equal(ayse.role, "STUDENT");
  assert.equal(ayse.mustVerifyEmail, true);
  assert.equal(ayse.emailVerifiedAt, null);
  assert.equal(ayse.createdByTeacherId, teacher.id);
  assert.deepEqual(ayse.apExams.map((e) => e.subjectId), ["ap-biology"]);
  assert.ok(await verifyPassword("Secret-123", ayse.password!));
  const can = await db.user.findUniqueOrThrow({ where: { email: `can-${tag}@school.example` } });
  assert.ok(await verifyPassword("Shared-pass-1", can.password!), "row without a password uses the shared one");
  const untouched = await db.user.findUniqueOrThrow({ where: { id: student.id } });
  assert.equal(untouched.password, null, "an existing account is never re-passworded");

  assert.deepEqual((await myCreatedStudents(teacher)).map((s) => s.email).sort(), [`ayse-${tag}@school.example`, `can-${tag}@school.example`]);
  assert.equal((await myCreatedStudents(other)).length, 0, "teachers see only their own students");
  await assert.rejects(resendStudentVerification(other, ayse.id), /not found/);

  // When DNS itself is broken (even gmail.com "has no mail"), nobody is refused for it.
  const down = await createStudentAccounts(teacher, { text: `Deniz,deniz-${tag}@nomail.example,Secret-123`, subjectIds: [] }, brokenDns);
  assert.deepEqual(down.results.map((r) => r.status), ["created"]);

  // A bad line means nothing is created.
  const bad = await createStudentAccounts(teacher, { text: `New,new-${tag}@school.example,Secret-123\nBroken,not-an-email,Secret-123`, subjectIds: [] }, fakeDns);
  assert.match(bad.errors[0], /Line 2/);
  assert.equal(await db.user.count({ where: { email: `new-${tag}@school.example` } }), 0);
});

test("unverified teacher-created students cannot start mocks; new mocks are announced", async () => {
  const [teacher, admin] = await Promise.all([account("TEACHER"), account("ADMIN")]);
  await createStudentAccounts(teacher, { text: `Zeynep,zeynep-${tag}@school.example,Secret-123`, subjectIds: ["ap-biology"] }, fakeDns);
  const z = await db.user.findUniqueOrThrow({ where: { email: `zeynep-${tag}@school.example` } });
  const mock = await createMock(teacher, { subjectId: "ap-biology", title: `Roster mock ${tag}`, sections: [{ title: "A", directions: "", minutes: 10 }] });
  await addQuestion(teacher, mock.id, { section: 0, type: "MCQ", prompt: "Q", choices: ["a", "b"], answerKey: "A", marks: 1 });
  await setMockStatus(teacher, mock.id, "REVIEW");
  await setMockStatus(admin, mock.id, "PUBLISHED");
  assert.ok((await announceNewMock(mock.id)) >= 1);
  assert.ok(await db.notification.findFirst({ where: { userId: z.id, dedupeKey: `ap-new-mock:${mock.id}` } }), "told in the app");

  await assert.rejects(startAttempt(z, mock.id), /Verify your email/);
  const verified = await db.user.update({ where: { id: z.id }, data: { emailVerifiedAt: new Date() } });
  assert.ok(await startAttempt(verified, mock.id), "opens once verified");
});
