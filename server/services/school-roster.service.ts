import "server-only";
import { randomInt } from "node:crypto";
import { db } from "@/server/db";
import { hashPassword, verifyPassword } from "@/server/auth/password";
import { sendWelcomeVerification } from "@/server/services/account-email.service";
import { STUDENT_LOGIN_DOMAIN, loginBase, slug, studentsInGroup } from "@/lib/school-roster";

export type ImportedStudent = { line: number; name: string; login: string; password: string | null; status: "created" | "reset" | "exists"; parentEmails: string[] };

const LETTERS = "abcdefghjkmnpqrstuvwxyz"; // no i, l, o: easy to read on paper
/** First passwords share one pattern, e.g. "Csp-4827km": the class code, four digits, two letters. */
export function firstPassword(group: string) {
  const code = slug(group.replace(/^ap\s+/i, "")).slice(0, 6) || "ap";
  const prefix = code.charAt(0).toUpperCase() + code.slice(1);
  const digits = String(randomInt(0, 10000)).padStart(4, "0");
  return `${prefix}-${digits}${LETTERS[randomInt(LETTERS.length)]}${LETTERS[randomInt(LETTERS.length)]}`;
}

/**
 * Owner tool: makes accounts for one class group of a school export and puts them in the owner's
 * course for the subject (created if needed), so the owner is their teacher. New accounts get a
 * login ID and a first password and must change both on first sign-in. Running it again never
 * duplicates a student; with `resetPending`, students who have not signed in yet get a new password.
 */
export async function importSchoolList(owner: { id: string }, input: { text: string; group: string; subjectId: string; resetPending?: boolean }) {
  const group = input.group.trim();
  if (!group) throw new Error("Write the class group, e.g. AP CSP.");
  const { students, error } = studentsInGroup(input.text, group);
  if (error) throw new Error(error);
  if (students.length === 0) throw new Error(`No students in the group “${group}”.`);
  if (students.length > 300) throw new Error("At most 300 students at a time.");
  const subject = await db.apSubject.findUnique({ where: { id: input.subjectId }, select: { id: true, name: true } });
  if (!subject) throw new Error("Choose the AP subject.");

  const course = (await db.apCourse.findFirst({ where: { teacherId: owner.id, subjectId: subject.id }, orderBy: { createdAt: "asc" }, select: { id: true, name: true } }))
    ?? (await db.apCourse.create({ data: { teacherId: owner.id, subjectId: subject.id, name: subject.name }, select: { id: true, name: true } }));

  // Students this tool already made for the owner: matched by name, so a second run adds nobody twice.
  const earlier = await db.user.findMany({
    where: { createdByTeacherId: owner.id, email: { endsWith: `@${STUDENT_LOGIN_DOMAIN}` } },
    select: { id: true, name: true, email: true, mustChangePassword: true },
  });
  const byName = new Map(earlier.map((u) => [u.name.toLocaleLowerCase("tr"), u]));
  const taken = new Set((await db.user.findMany({ where: { email: { endsWith: `@${STUDENT_LOGIN_DOMAIN}` } }, select: { email: true } })).map((u) => u.email));

  const results: ImportedStudent[] = [];
  for (const s of students) {
    const short = (email: string) => email.replace(`@${STUDENT_LOGIN_DOMAIN}`, "");
    const found = byName.get(s.name.toLocaleLowerCase("tr"));
    let userId: string;
    if (found) {
      userId = found.id;
      if (input.resetPending && found.mustChangePassword) {
        const password = firstPassword(group);
        await db.user.update({ where: { id: found.id }, data: { password: await hashPassword(password) } });
        results.push({ line: s.line, name: s.name, login: short(found.email), password, status: "reset", parentEmails: s.parentEmails });
      } else {
        results.push({ line: s.line, name: s.name, login: found.mustChangePassword ? short(found.email) : found.email, password: null, status: "exists", parentEmails: s.parentEmails });
      }
    } else {
      const base = loginBase(s.name);
      let login = base;
      for (let n = 2; taken.has(`${login}@${STUDENT_LOGIN_DOMAIN}`); n++) login = `${base}${n}`;
      const email = `${login}@${STUDENT_LOGIN_DOMAIN}`;
      taken.add(email);
      const password = firstPassword(group);
      const user = await db.user.create({
        data: {
          name: s.name, email, password: await hashPassword(password), role: "STUDENT", locale: "en",
          mustChangePassword: true, mustVerifyEmail: false, createdByTeacherId: owner.id,
          apExams: { create: [{ subjectId: subject.id }] },
        },
        select: { id: true },
      });
      userId = user.id;
      byName.set(s.name.toLocaleLowerCase("tr"), { id: user.id, name: s.name, email, mustChangePassword: true });
      results.push({ line: s.line, name: s.name, login, password, status: "created", parentEmails: s.parentEmails });
    }
    await db.apCourseStudent.upsert({ where: { courseId_studentId: { courseId: course.id, studentId: userId } }, create: { courseId: course.id, studentId: userId }, update: {} });
    await db.userApExam.upsert({ where: { userId_subjectId: { userId, subjectId: subject.id } }, create: { userId, subjectId: subject.id }, update: {} }).catch(() => undefined);
  }
  return { course, subject: subject.name, results };
}

/**
 * First sign-in of an imported student: a new password (not the first one) and their own email
 * address, which becomes their login. The address is then verified with the usual email link.
 */
export async function completeFirstLogin(userId: string, input: { email: string; password: string; confirm: string }) {
  const user = await db.user.findUnique({ where: { id: userId }, select: { id: true, name: true, password: true, mustChangePassword: true, locale: true } });
  if (!user?.mustChangePassword) throw new Error("Your password is already set.");
  const email = input.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(email) || email.endsWith(".invalid")) throw new Error("Write your own email address.");
  if (input.password.length < 8 || input.password.length > 128) throw new Error("Şifre en az 8 karakter olmalı.");
  if (input.password !== input.confirm) throw new Error("The two passwords are not the same.");
  if (user.password && (await verifyPassword(input.password, user.password))) throw new Error("Choose a new password, not the one you were given.");
  const other = await db.user.findUnique({ where: { email }, select: { id: true } });
  if (other && other.id !== user.id) throw new Error("This email address already has a Netfener account. Use another one, or ask your teacher.");
  await db.user.update({
    where: { id: user.id },
    data: { email, password: await hashPassword(input.password), mustChangePassword: false, mustVerifyEmail: true, emailVerifiedAt: null },
  });
  await sendWelcomeVerification({ id: user.id, email, name: user.name, locale: user.locale }).catch((e) => console.error("[first-login] verification email failed", e));
  return { email };
}
