import "server-only";
import { randomUUID } from "node:crypto";
import { db } from "@/server/db";
import { hashLoginCode, newLoginCode, openLoginCode, sealLoginCode } from "@/server/auth/login-code";
import { INTEREST_EXAMS, isInterestCode, type InterestCode } from "@/lib/exam-interests";
import { ESOL_LEVELS, esolLevelRef } from "@/lib/esol";
import type { CambridgeLevel } from "@/content/cambridge-tests/types";
import { LEVELS as CAMBRIDGE_LEVELS } from "@/content/cambridge-tests/registry";

/** Code accounts carry a placeholder address under the reserved .invalid TLD: never mailed. */
export const CODE_ACCOUNT_DOMAIN = "kod.netfener.invalid";

export type CodeAccountRole = "STUDENT" | "TEACHER";

const need: (ok: unknown, message: string) => asserts ok = (ok, message) => { if (!ok) throw new Error(message); };

/** A code that no account uses yet (and its hash). */
async function freshCode() {
  for (let i = 0; i < 5; i++) {
    const code = newLoginCode();
    const hash = hashLoginCode(code)!;
    if (!(await db.user.findUnique({ where: { loginCodeHash: hash }, select: { id: true } }))) return { code, hash };
  }
  throw new Error("Could not make a new code. Try again.");
}

/** What a code account studies: AP courses (the owner's), Netfener exams and Cambridge English levels. */
export type CodeAccountStudies = { courseIds?: string[]; exams?: string[]; esolLevels?: string[] };

/**
 * The Super Admin makes an account that signs in with a code instead of an email and password
 * (BookR Class style). Sign-in checks a keyed hash; an encrypted copy lets the Super Admin view it later. A student can be
 * put straight into the owner's AP courses, Netfener exams (IELTS, YDS, ...) and Cambridge levels.
 */
export async function createCodeAccount(owner: { id: string }, input: { name: string; role: CodeAccountRole; courseId?: string | null } & CodeAccountStudies) {
  const name = input.name.trim().replace(/\s+/g, " ");
  need(name.length >= 2 && name.length <= 120, "Write the person's name.");
  need(input.role === "STUDENT" || input.role === "TEACHER", "Choose student or teacher.");
  const student = input.role === "STUDENT";
  const courseIds = [...new Set([...(input.courseIds ?? []), ...(input.courseId ? [input.courseId] : [])])];
  const courses = student && courseIds.length ? await db.apCourse.findMany({ where: { id: { in: courseIds }, teacherId: owner.id }, select: { id: true, subjectId: true } }) : [];
  if (student) need(courses.length === courseIds.length, "Course not found.");
  const exams = student ? [...new Set(input.exams ?? [])] : [];
  need(exams.every(isInterestCode), "Unknown exam.");
  const levels = student ? [...new Set(input.esolLevels ?? [])] : [];
  need(levels.every((l) => (ESOL_LEVELS as string[]).includes(l)), "Unknown Cambridge level.");
  const order = INTEREST_EXAMS.map((e) => e.code as string);
  const { code, hash } = await freshCode();
  const user = await db.user.create({
    data: {
      name, role: input.role, email: `kod-${randomUUID()}@${CODE_ACCOUNT_DOMAIN}`, password: null,
      loginCodeHash: hash, loginCodeSealed: sealLoginCode(code), adminManaged: true, mustVerifyEmail: false, createdByTeacherId: owner.id, locale: "tr",
      ...(courses.length ? {
        apExams: { create: [...new Set(courses.map((c) => c.subjectId))].map((subjectId) => ({ subjectId })) },
        apCourseSeats: { create: courses.map((c) => ({ courseId: c.id })) },
      } : {}),
      ...(exams.length ? { examInterests: { create: (exams as InterestCode[]).sort((a, b) => order.indexOf(a) - order.indexOf(b)).map((examCode, position) => ({ examCode, position })) } } : {}),
      ...(levels.length ? { savedTests: { create: (levels as CambridgeLevel[]).map((l) => ({ ref: esolLevelRef(l) })) } } : {}),
    },
    select: { id: true, name: true, role: true },
  });
  return { ...user, code };
}

/** A new code for a code account; the old one stops working at once (also signs out its devices). */
export async function regenerateLoginCode(accountId: string) {
  const user = await db.user.findFirst({ where: { id: accountId, adminManaged: true }, select: { id: true, name: true } });
  need(user, "Account not found.");
  const { code, hash } = await freshCode();
  await db.$transaction([
    db.user.update({ where: { id: user.id }, data: { loginCodeHash: hash, loginCodeSealed: sealLoginCode(code) } }),
    db.authSession.updateMany({ where: { userId: user.id, revokedAt: null }, data: { revokedAt: new Date() } }),
  ]);
  return { ...user, code };
}

/** Turns a code account on or off (off: the code no longer signs in; open sessions end). */
export async function setCodeAccountActive(accountId: string, active: boolean) {
  const user = await db.user.findFirst({ where: { id: accountId, adminManaged: true }, select: { id: true } });
  need(user, "Account not found.");
  await db.user.update({ where: { id: user.id }, data: { isActive: active } });
  if (!active) await db.authSession.updateMany({ where: { userId: user.id, revokedAt: null }, data: { revokedAt: new Date() } });
}

export async function listCodeAccounts() {
  const rows = await db.user.findMany({
    where: { adminManaged: true },
    orderBy: { createdAt: "desc" },
    take: 500,
    select: {
      id: true, name: true, role: true, isActive: true, createdAt: true, loginCodeSealed: true,
      apCourseSeats: { select: { course: { select: { name: true } } } },
      examInterests: { orderBy: { position: "asc" }, select: { examCode: true } },
      savedTests: { where: { ref: { startsWith: "cambridge:" } }, select: { ref: true } },
    },
  });
  const examLabel = (code: string) => INTEREST_EXAMS.find((e) => e.code === code)?.label ?? code;
  return rows.map((r) => ({
    id: r.id, name: r.name, role: r.role, isActive: r.isActive, createdAt: r.createdAt.toISOString(),
    // Codes made before codes were kept show as null: a "New code" makes one viewable.
    code: openLoginCode(r.loginCodeSealed),
    courses: [...r.apCourseSeats.map((c) => c.course.name), ...r.examInterests.map((e) => examLabel(e.examCode)), ...r.savedTests.map((t) => { const id = t.ref.slice("cambridge:".length); return `Cambridge ${CAMBRIDGE_LEVELS.find((l) => l.id === id)?.name ?? id}`; })],
  }));
}

/** Signs in with a code: the active account whose code hash matches, or null. */
export async function accountForLoginCode(raw: unknown) {
  const hash = hashLoginCode(raw);
  if (!hash) return null;
  const user = await db.user.findUnique({ where: { loginCodeHash: hash }, select: { id: true, email: true, name: true, isActive: true } });
  return user?.isActive ? { id: user.id, email: user.email, name: user.name } : null;
}
