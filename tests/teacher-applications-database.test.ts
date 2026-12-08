import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import { applyAsTeacher, decideTeacherApplication, listTeacherApplications, teacherApplicationInput } from "../server/services/teacher-applications.service";
import { staffLandingPath, studentLandingPath } from "../server/services/exam-subsite.service";

const target = new URL(process.env.DATABASE_URL!);
if (!["localhost", "127.0.0.1"].includes(target.hostname) || !target.pathname.endsWith("_test")) throw new Error("Requires an isolated localhost *_test database");

const users: string[] = [];
after(async () => {
  await db.user.deleteMany({ where: { id: { in: users } } });
  await db.$disconnect();
});
async function account(role: "STUDENT" | "TEACHER" | "ADMIN") {
  const user = await db.user.create({ data: { name: role.toLowerCase(), email: `ta-${randomUUID()}@example.test`, role } });
  users.push(user.id);
  return user;
}

test("teacher fields are required and tidied", () => {
  assert.equal(teacherApplicationInput({ institution: " ", subjects: "AP CSP" }), null);
  assert.deepEqual(teacherApplicationInput({ institution: "  Ata  Lisesi ", subjects: "AP CSP", note: "" }), { institution: "Ata Lisesi", subjects: "AP CSP", note: null });
  assert.equal(teacherApplicationInput({ institution: "Ata", subjects: ["IELTS", "AP Biology", "IELTS"], other: "Robotics, coding" })?.subjects, "IELTS, AP Biology, Diğer: Robotics; coding");
  assert.equal(teacherApplicationInput({ institution: "Ata", subjects: [], other: "" }), null, "at least one subject");
});

test("a teacher sign-up waits for an admin; approval makes the account a teacher", async () => {
  const [applicant, admin, teacher] = await Promise.all([account("STUDENT"), account("ADMIN"), account("TEACHER")]);
  await applyAsTeacher(applicant.id, { institution: "Ata Lisesi", subjects: "IELTS, AP Computer Science Principles, AP Biology, Diğer: Robotics", note: null });
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: applicant.id } })).role, "STUDENT", "not a teacher until approved");
  assert.equal(await studentLandingPath(applicant.id), "/dashboard/ogretmen-basvurusu");
  assert.ok(await db.notification.findFirst({ where: { userId: admin.id, dedupeKey: "teacher-applications" } }), "admins are told");

  assert.deepEqual(await listTeacherApplications(teacher), [], "teachers cannot see applications");
  await assert.rejects(decideTeacherApplication(teacher, applicant.id, true), "teachers cannot approve");
  assert.ok((await listTeacherApplications(admin)).some((a) => a.userId === applicant.id));

  assert.equal(await decideTeacherApplication(admin, applicant.id, true), true);
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: applicant.id } })).role, "TEACHER");
  const added = (await db.userApExam.findMany({ where: { userId: applicant.id } })).map((r) => r.subjectId).sort();
  assert.deepEqual(added, ["ap-biology", "ap-computer-science-principles"], "the AP exams they picked are added");
  assert.equal(await staffLandingPath({ id: applicant.id, role: "TEACHER" }), "/admin/ap", "an AP teacher lands in the AP area");
  assert.equal(await staffLandingPath({ id: teacher.id, role: "TEACHER" }), "/admin", "other teachers keep the admin panel");
  assert.equal(await decideTeacherApplication(admin, applicant.id, false), false, "decided once");
  assert.ok(await db.notification.findFirst({ where: { userId: applicant.id, dedupeKey: "teacher-application" } }));
});

test("a rejected applicant stays a student and may apply again", async () => {
  const [applicant, admin] = await Promise.all([account("STUDENT"), account("ADMIN")]);
  await applyAsTeacher(applicant.id, { institution: "X", subjects: "IELTS", note: null });
  await decideTeacherApplication(admin, applicant.id, false);
  assert.equal((await db.user.findUniqueOrThrow({ where: { id: applicant.id } })).role, "STUDENT");
  await applyAsTeacher(applicant.id, { institution: "Ata Lisesi", subjects: "IELTS", note: "Second try" });
  assert.equal((await db.teacherApplication.findUniqueOrThrow({ where: { userId: applicant.id } })).status, "PENDING");
  // Staff accounts never apply.
  assert.equal(await applyAsTeacher(admin.id, { institution: "X", subjects: "Y", note: null }), null);
});
