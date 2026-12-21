import "server-only";
import { db } from "@/server/db";
import { isApAdmin } from "@/lib/roles";
import { AP_HOME } from "@/lib/ap";
import { notify } from "@/server/services/notifications.service";

/**
 * AP courses: a teacher's classes. A teacher may run several, each for one AP (or Pre-AP) subject,
 * even more than one for the same subject. Students are added by email; a student in a course
 * gets the course's subject on their AP dashboard, so they see its mocks.
 */

type Staff = { id: string; role: string; name?: string | null };

export class ApCourseError extends Error {}
function need(ok: unknown, message: string): asserts ok {
  if (!ok) throw new ApCourseError(message);
}

const COURSE_NAME_MAX = 80;
const COURSES_MAX = 50;
const ADD_MAX = 300;

/** Teachers manage their own courses; AP admins and admins see and manage every course. */
const canManageAll = (u: Staff) => isApAdmin(u.role);
const isStaff = (u: Staff) => u.role === "TEACHER" || canManageAll(u);

async function ownCourse(user: Staff, courseId: string) {
  need(isStaff(user), "Only teachers can manage AP courses.");
  const course = await db.apCourse.findUnique({ where: { id: courseId }, include: { subject: { select: { id: true, name: true } }, teacher: { select: { id: true, name: true } } } });
  need(course && (canManageAll(user) || course.teacherId === user.id), "Course not found.");
  return course;
}

/** The teacher's courses (every course for admins), with how many students and mocks each has. */
export async function listCourses(user: Staff) {
  if (!isStaff(user)) return [];
  const courses = await db.apCourse.findMany({
    where: canManageAll(user) ? {} : { teacherId: user.id },
    orderBy: [{ subject: { sortOrder: "asc" } }, { name: "asc" }],
    include: { subject: { select: { id: true, name: true } }, teacher: { select: { name: true } }, _count: { select: { students: true } } },
  });
  const mocks = await db.apMock.groupBy({
    by: ["subjectId", "ownerTeacherId"],
    where: { subjectId: { in: [...new Set(courses.map((c) => c.subjectId))] }, status: "PUBLISHED" },
    _count: { _all: true },
  });
  return courses.map((c) => ({
    id: c.id,
    name: c.name,
    subjectId: c.subjectId,
    subjectName: c.subject.name,
    teacherName: c.teacher.name,
    students: c._count.students,
    publishedMocks: mocks.filter((m) => m.subjectId === c.subjectId && m.ownerTeacherId === c.teacherId).reduce((n, m) => n + m._count._all, 0),
  }));
}

/** A new course; the subject is also added to the teacher's AP area (reports, mock creation). */
export async function createCourse(user: Staff, input: { subjectId: string; name?: string }) {
  need(isStaff(user), "Only teachers can create AP courses.");
  const subject = await db.apSubject.findFirst({ where: { id: input.subjectId, isActive: true } });
  need(subject, "Choose an AP subject.");
  need((await db.apCourse.count({ where: { teacherId: user.id } })) < COURSES_MAX, `You can run up to ${COURSES_MAX} courses.`);
  const name = (input.name?.trim() || subject.name).slice(0, COURSE_NAME_MAX);
  const course = await db.apCourse.create({ data: { teacherId: user.id, subjectId: subject.id, name } });
  await db.userApExam.upsert({ where: { userId_subjectId: { userId: user.id, subjectId: subject.id } }, create: { userId: user.id, subjectId: subject.id }, update: {} });
  return course;
}

export async function renameCourse(user: Staff, courseId: string, name: string) {
  await ownCourse(user, courseId);
  const clean = name.trim().slice(0, COURSE_NAME_MAX);
  need(clean, "Give the course a name.");
  await db.apCourse.update({ where: { id: courseId }, data: { name: clean } });
}

/** Deleting a course only removes the class list; students keep their accounts, subject and results. */
export async function deleteCourse(user: Staff, courseId: string) {
  await ownCourse(user, courseId);
  await db.apCourse.delete({ where: { id: courseId } });
}

export type AddStudentsResult = { email: string; status: "added" | "already" | "no-account" | "not-student" }[];

/**
 * Adds students to a course by email (one per line, or separated by commas or spaces). Only existing
 * student accounts are added; the rest are reported so the teacher can create them first.
 */
export async function addStudentsByEmail(user: Staff, courseId: string, raw: string): Promise<AddStudentsResult> {
  const course = await ownCourse(user, courseId);
  const emails = [...new Set(raw.toLowerCase().split(/[\s,;]+/).map((e) => e.trim()).filter((e) => e.includes("@")))];
  need(emails.length, "Write at least one email address.");
  need(emails.length <= ADD_MAX, `Add up to ${ADD_MAX} students at a time.`);
  const users = await db.user.findMany({ where: { email: { in: emails } }, select: { id: true, email: true, role: true } });
  const byEmail = new Map(users.map((u) => [u.email.toLowerCase(), u]));
  const already = new Set((await db.apCourseStudent.findMany({ where: { courseId, studentId: { in: users.map((u) => u.id) } }, select: { studentId: true } })).map((r) => r.studentId));
  const result: AddStudentsResult = [];
  const toAdd: string[] = [];
  for (const email of emails) {
    const u = byEmail.get(email);
    if (!u) result.push({ email, status: "no-account" });
    else if (u.role !== "STUDENT") result.push({ email, status: "not-student" });
    else if (already.has(u.id)) result.push({ email, status: "already" });
    else {
      result.push({ email, status: "added" });
      toAdd.push(u.id);
    }
  }
  await enroll(course, toAdd);
  return result;
}

/** Puts students in a course and gives them its subject (so its mocks show on their AP dashboard). */
export async function enroll(course: { id: string; subjectId: string; name: string; teacher?: { name: string } | null }, studentIds: string[]) {
  if (!studentIds.length) return;
  await db.$transaction([
    db.apCourseStudent.createMany({ data: studentIds.map((studentId) => ({ courseId: course.id, studentId })), skipDuplicates: true }),
    db.userApExam.createMany({ data: studentIds.map((userId) => ({ userId, subjectId: course.subjectId })), skipDuplicates: true }),
  ]);
  const teacher = course.teacher?.name ?? "";
  await Promise.all(
    studentIds.map((id) =>
      notify(id, { title: "AP kursuna eklendin", body: `${teacher ? `${teacher} seni ` : "Seni "}"${course.name}" kursuna ekledi. Denemelerin AP sayfanda.`, href: AP_HOME, category: "SYSTEM", key: `ap-course:${course.id}:${id}` }).catch(() => undefined),
    ),
  );
}

/** Takes a student off the class list; their account, subject and results stay. */
export async function removeStudent(user: Staff, courseId: string, studentId: string) {
  await ownCourse(user, courseId);
  await db.apCourseStudent.deleteMany({ where: { courseId, studentId } });
}

const pct = (score: number | null, max: number) => (score !== null && max > 0 ? Math.round((score / max) * 100) : null);

/**
 * One course: its students with how they are doing on the teacher's mocks for the course subject
 * (attempts, waiting to be marked, average of marked attempts, last activity).
 */
export async function courseDetail(user: Staff, courseId: string) {
  const course = await ownCourse(user, courseId);
  const seats = await db.apCourseStudent.findMany({
    where: { courseId },
    orderBy: { student: { name: "asc" } },
    select: { addedAt: true, student: { select: { id: true, name: true, email: true, emailVerifiedAt: true, isActive: true } } },
  });
  const ids = seats.map((s) => s.student.id);
  const attempts = ids.length
    ? await db.apAttempt.findMany({
        where: { userId: { in: ids }, mock: { subjectId: course.subjectId, ownerTeacherId: course.teacherId } },
        select: { userId: true, status: true, score: true, maxScore: true, startedAt: true, submittedAt: true },
      })
    : [];
  const students = seats.map(({ student, addedAt }) => {
    const mine = attempts.filter((a) => a.userId === student.id);
    const marked = mine.filter((a) => a.status === "MARKED");
    const last = mine.map((a) => a.submittedAt ?? a.startedAt).sort((a, b) => b.getTime() - a.getTime())[0] ?? null;
    return {
      id: student.id,
      name: student.name,
      email: student.email,
      verified: Boolean(student.emailVerifiedAt),
      active: student.isActive,
      addedAt,
      attempts: mine.length,
      waiting: mine.filter((a) => a.status === "SUBMITTED").length,
      average: marked.length ? Math.round(marked.reduce((s, a) => s + (pct(a.score, a.maxScore) ?? 0), 0) / marked.length) : null,
      lastActivity: last,
    };
  });
  const mocks = await db.apMock.findMany({ where: { subjectId: course.subjectId, ownerTeacherId: course.teacherId }, select: { id: true, title: true, status: true }, orderBy: { createdAt: "desc" } });
  return { id: course.id, name: course.name, subjectId: course.subjectId, subjectName: course.subject.name, teacherName: course.teacher.name, students, mocks };
}

/** Students the teacher created who are not in this course yet (for the quick "add" list). */
export async function studentsToAdd(user: Staff, courseId: string) {
  const course = await ownCourse(user, courseId);
  return db.user.findMany({
    where: { role: "STUDENT", createdByTeacherId: course.teacherId, apCourseSeats: { none: { courseId } } },
    orderBy: { name: "asc" },
    take: 500,
    select: { id: true, name: true, email: true },
  });
}

/** Adds students the teacher picked from their own list. */
export async function addStudentsById(user: Staff, courseId: string, studentIds: string[]) {
  const course = await ownCourse(user, courseId);
  const allowed = await db.user.findMany({ where: { id: { in: studentIds.slice(0, ADD_MAX) }, role: "STUDENT", ...(canManageAll(user) ? {} : { createdByTeacherId: course.teacherId }) }, select: { id: true } });
  await enroll(course, allowed.map((u) => u.id));
  return allowed.length;
}

/** A student's courses, for their AP dashboard. */
export async function coursesForStudent(studentId: string) {
  const seats = await db.apCourseStudent.findMany({ where: { studentId }, select: { course: { select: { id: true, name: true, subject: { select: { name: true } }, teacher: { select: { name: true } } } } } });
  return seats.map((s) => ({ id: s.course.id, name: s.course.name, subjectName: s.course.subject.name, teacherName: s.course.teacher.name }));
}

/** Courses a teacher may put newly created accounts into (from the bulk "add students" form). */
export async function enrollInCourses(user: Staff, courseIds: string[], studentIds: string[]) {
  for (const id of [...new Set(courseIds)]) {
    const course = await ownCourse(user, id);
    await enroll(course, studentIds);
  }
}
