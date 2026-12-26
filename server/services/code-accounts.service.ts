import "server-only";
import { randomUUID } from "node:crypto";
import { db } from "@/server/db";
import { hashLoginCode, newLoginCode } from "@/server/auth/login-code";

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

/**
 * The Super Admin makes an account that signs in with a code instead of an email and password
 * (BookR Class style). The code is returned once; only its keyed hash is stored. Optionally the
 * student joins one of the owner's AP courses.
 */
export async function createCodeAccount(owner: { id: string }, input: { name: string; role: CodeAccountRole; courseId?: string | null }) {
  const name = input.name.trim().replace(/\s+/g, " ");
  need(name.length >= 2 && name.length <= 120, "Write the person's name.");
  need(input.role === "STUDENT" || input.role === "TEACHER", "Choose student or teacher.");
  const course = input.courseId ? await db.apCourse.findFirst({ where: { id: input.courseId, teacherId: owner.id }, select: { id: true, subjectId: true } }) : null;
  if (input.courseId) need(course, "Course not found.");
  const { code, hash } = await freshCode();
  const user = await db.user.create({
    data: {
      name, role: input.role, email: `kod-${randomUUID()}@${CODE_ACCOUNT_DOMAIN}`, password: null,
      loginCodeHash: hash, adminManaged: true, mustVerifyEmail: false, createdByTeacherId: owner.id, locale: "tr",
      ...(course && input.role === "STUDENT" ? { apExams: { create: [{ subjectId: course.subjectId }] }, apCourseSeats: { create: [{ courseId: course.id }] } } : {}),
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
    db.user.update({ where: { id: user.id }, data: { loginCodeHash: hash } }),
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
    select: { id: true, name: true, role: true, isActive: true, createdAt: true, apCourseSeats: { select: { course: { select: { name: true } } } } },
  });
  return rows.map((r) => ({ id: r.id, name: r.name, role: r.role, isActive: r.isActive, createdAt: r.createdAt.toISOString(), courses: r.apCourseSeats.map((c) => c.course.name) }));
}

/** Signs in with a code: the active account whose code hash matches, or null. */
export async function accountForLoginCode(raw: unknown) {
  const hash = hashLoginCode(raw);
  if (!hash) return null;
  const user = await db.user.findUnique({ where: { loginCodeHash: hash }, select: { id: true, email: true, name: true, isActive: true } });
  return user?.isActive ? { id: user.id, email: user.email, name: user.name } : null;
}
