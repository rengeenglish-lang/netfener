import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { db } from "../server/db";
import {
  addStudentsById,
  addStudentsByEmail,
  courseDetail,
  coursesForStudent,
  createCourse,
  deleteCourse,
  listCourses,
  removeStudent,
  renameCourse,
  studentsToAdd,
} from "../server/services/ap-courses.service";

const target = new URL(process.env.DATABASE_URL!);
if (!["localhost", "127.0.0.1"].includes(target.hostname) || !target.pathname.endsWith("_test")) throw new Error("Requires an isolated localhost *_test database");

const users: string[] = [];
after(async () => {
  await db.user.deleteMany({ where: { id: { in: users } } });
  await db.$disconnect();
});

async function account(role: "STUDENT" | "TEACHER" | "ADMIN", extra: { createdByTeacherId?: string } = {}) {
  const user = await db.user.create({ data: { name: `${role.toLowerCase()} ${randomUUID().slice(0, 4)}`, email: `apc-${randomUUID()}@example.test`, role, ...extra } });
  users.push(user.id);
  return user;
}
const CALC = "ap-calculus-ab";
const BIO = "ap-biology";

test("a teacher runs several courses, even two groups of the same subject", async () => {
  const teacher = await account("TEACHER");
  const a = await createCourse(teacher, { subjectId: CALC, name: "Calculus AB – Group A" });
  const b = await createCourse(teacher, { subjectId: CALC, name: "Calculus AB – Group B" });
  const bio = await createCourse(teacher, { subjectId: BIO });
  assert.equal(bio.name, "AP Biology", "the subject name is the default course name");
  assert.deepEqual((await listCourses(teacher)).map((c) => c.name).sort(), ["AP Biology", "Calculus AB – Group A", "Calculus AB – Group B"]);
  // The subjects join the teacher's AP area (reports, mock creation).
  assert.equal(await db.userApExam.count({ where: { userId: teacher.id, subjectId: { in: [CALC, BIO] } } }), 2);
  await renameCourse(teacher, a.id, "  Period 2  ");
  assert.equal((await courseDetail(teacher, a.id)).name, "Period 2");
  await assert.rejects(renameCourse(teacher, b.id, "   "), /name/);
  await assert.rejects(createCourse(teacher, { subjectId: "no-such-subject" }), /AP subject/);
});

test("students are added by email or from the teacher's list, get the subject, and can be removed", async () => {
  const teacher = await account("TEACHER");
  const course = await createCourse(teacher, { subjectId: CALC, name: "Group A" });
  const ayse = await account("STUDENT", { createdByTeacherId: teacher.id });
  const mehmet = await account("STUDENT");
  const otherTeacher = await account("TEACHER");
  const result = await addStudentsByEmail(teacher, course.id, `${ayse.email}\n${mehmet.email.toUpperCase()}, nobody-${randomUUID()}@example.test ${otherTeacher.email}`);
  assert.deepEqual(result.map((r) => r.status), ["added", "added", "no-account", "not-student"]);
  assert.deepEqual((await addStudentsByEmail(teacher, course.id, ayse.email)).map((r) => r.status), ["already"]);
  // A student in a course sees its subject's mocks on their AP dashboard, and the course itself.
  assert.ok(await db.userApExam.findUnique({ where: { userId_subjectId: { userId: mehmet.id, subjectId: CALC } } }));
  assert.deepEqual((await coursesForStudent(mehmet.id)).map((c) => [c.name, c.teacherName]), [["Group A", teacher.name]]);
  assert.ok(await db.notification.findFirst({ where: { userId: mehmet.id, href: "/dashboard/ap" } }), "the student is told");

  const detail = await courseDetail(teacher, course.id);
  assert.equal(detail.students.length, 2);
  await removeStudent(teacher, course.id, mehmet.id);
  assert.deepEqual((await courseDetail(teacher, course.id)).students.map((s) => s.id), [ayse.id]);
  assert.ok(await db.userApExam.findUnique({ where: { userId_subjectId: { userId: mehmet.id, subjectId: CALC } } }), "removing keeps the student's subject");

  // The quick list offers only the teacher's own students not already in the course.
  const own = await account("STUDENT", { createdByTeacherId: teacher.id });
  assert.deepEqual((await studentsToAdd(teacher, course.id)).map((s) => s.id), [own.id]);
  assert.equal(await addStudentsById(teacher, course.id, [own.id, mehmet.id]), 1, "a student the teacher did not create is not added from the list");
});

test("only the course's teacher (or an AP admin) manages it; deleting keeps students and results", async () => {
  const [teacher, stranger, admin] = await Promise.all([account("TEACHER"), account("TEACHER"), account("ADMIN")]);
  const course = await createCourse(teacher, { subjectId: BIO });
  const student = await account("STUDENT");
  await addStudentsByEmail(teacher, course.id, student.email);
  await assert.rejects(courseDetail(stranger, course.id), /not found/);
  await assert.rejects(addStudentsByEmail(stranger, course.id, student.email), /not found/);
  await assert.rejects(deleteCourse(stranger, course.id), /not found/);
  assert.ok(!(await listCourses(stranger)).some((c) => c.id === course.id));
  assert.ok((await listCourses(admin)).some((c) => c.id === course.id), "admins see every course");
  assert.equal((await courseDetail(admin, course.id)).students.length, 1);
  await assert.rejects(createCourse(student, { subjectId: BIO }), /teachers/);

  await deleteCourse(teacher, course.id);
  assert.equal(await db.apCourse.count({ where: { id: course.id } }), 0);
  assert.ok(await db.user.findUnique({ where: { id: student.id } }));
  assert.ok(await db.userApExam.findUnique({ where: { userId_subjectId: { userId: student.id, subjectId: BIO } } }));
});

test("progress per student counts only the teacher's own mocks for the course subject", async () => {
  const teacher = await account("TEACHER");
  const course = await createCourse(teacher, { subjectId: BIO });
  const student = await account("STUDENT");
  await addStudentsByEmail(teacher, course.id, student.email);
  const sections = [{ title: "S", directions: "", minutes: 5 }];
  const mine = await db.apMock.create({ data: { ownerTeacherId: teacher.id, subjectId: BIO, title: "Mine", sections, status: "PUBLISHED" } });
  const other = await account("TEACHER");
  const theirs = await db.apMock.create({ data: { ownerTeacherId: other.id, subjectId: BIO, title: "Theirs", sections, status: "PUBLISHED" } });
  await db.apAttempt.create({ data: { userId: student.id, mockId: mine.id, status: "MARKED", score: 8, maxScore: 10, submittedAt: new Date(), deadlineAt: new Date() } });
  await db.apAttempt.create({ data: { userId: student.id, mockId: mine.id, status: "SUBMITTED", maxScore: 10, submittedAt: new Date(), deadlineAt: new Date() } });
  await db.apAttempt.create({ data: { userId: student.id, mockId: theirs.id, status: "MARKED", score: 1, maxScore: 10, submittedAt: new Date(), deadlineAt: new Date() } });
  const row = (await courseDetail(teacher, course.id)).students[0];
  assert.deepEqual({ attempts: row.attempts, waiting: row.waiting, average: row.average }, { attempts: 2, waiting: 1, average: 80 });
  assert.equal((await listCourses(teacher)).find((c) => c.id === course.id)?.publishedMocks, 1);
  await db.apMock.deleteMany({ where: { id: { in: [mine.id, theirs.id] } } });
});
