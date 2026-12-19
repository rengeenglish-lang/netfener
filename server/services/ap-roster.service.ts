import "server-only";
import { promises as dns } from "node:dns";
import { db } from "@/server/db";
import { hashPassword } from "@/server/auth/password";
import { sendTeacherCreatedAccountEmail } from "@/server/services/account-email.service";
import { ROSTER_MAX_ROWS, parseRoster } from "@/lib/ap-roster";

/**
 * AP teachers add their students' accounts in bulk. The teacher sets each password; the address
 * must be real, so (1) its domain has to accept mail and (2) the student cannot use AP or the
 * dashboard until they open the verification link sent to it.
 */

type Teacher = { id: string; role: string; name: string };
const isStaff = (u: { role: string }) => u.role === "TEACHER" || u.role === "ADMIN" || u.role === "SUPER_ADMIN";
const isAdmin = (u: { role: string }) => u.role === "ADMIN" || u.role === "SUPER_ADMIN";

export class RosterError extends Error {}

/** "yes": the domain takes mail; "no": it certainly does not; "unknown": DNS could not answer. */
/** A domain that always accepts mail, to tell "this domain has no mail" from "DNS is not working". */
const CONTROL_DOMAIN = "gmail.com";

export type DomainCheck = "yes" | "no" | "unknown";
export type MailDomainResolver = (domain: string) => Promise<DomainCheck>;

const withTimeout = <T,>(p: Promise<T>, ms: number) => Promise.race([p, new Promise<never>((_, reject) => setTimeout(() => reject(Object.assign(new Error("timeout"), { code: "ETIMEOUT" })), ms))]);
const definitelyMissing = (e: unknown) => ["ENOTFOUND", "ENODATA", "NXDOMAIN"].includes((e as { code?: string }).code ?? "");

/** MX records (a "null MX" means no mail), else an address record, as mail servers do (RFC 5321). */
export const dnsMailDomain: MailDomainResolver = async (domain) => {
  try {
    const mx = await withTimeout(dns.resolveMx(domain), 4000);
    if (mx.length) return mx.every((r) => r.exchange === "" || r.exchange === ".") ? "no" : "yes";
  } catch (e) {
    if (!definitelyMissing(e)) return "unknown";
  }
  try {
    const a = await withTimeout(dns.resolve4(domain).catch(() => dns.resolve6(domain)), 4000);
    return a.length ? "yes" : "no";
  } catch (e) {
    return definitelyMissing(e) ? "no" : "unknown";
  }
};

export type RosterResult = { line: number; name: string; email: string; status: "created" | "exists" | "bad-domain"; emailSent?: boolean };

/**
 * Checks the whole list first, then creates every new account in one go. Addresses that already
 * have an account are left untouched (never re-passworded); domains that cannot take mail are
 * refused. A domain DNS cannot answer for right now is let through: the verification link still
 * decides. Each new account gets the chosen AP subjects and the verification email.
 */
export async function createStudentAccounts(
  teacher: Teacher,
  input: { text: string; defaultPassword?: string; subjectIds: string[]; locale?: "tr" | "en" },
  resolveDomain: MailDomainResolver = dnsMailDomain,
): Promise<{ results: RosterResult[]; errors: string[] }> {
  if (!isStaff(teacher)) throw new RosterError("Only teachers can add student accounts.");
  const { rows, errors } = parseRoster(input.text, input.defaultPassword?.trim() ?? "");
  if (errors.length) return { results: [], errors };
  const subjects = input.subjectIds.length ? await db.apSubject.findMany({ where: { id: { in: input.subjectIds }, isActive: true }, select: { id: true } }) : [];
  if (subjects.length !== new Set(input.subjectIds).size) return { results: [], errors: ["One of the chosen AP subjects was not found."] };

  const existing = new Set((await db.user.findMany({ where: { email: { in: rows.map((r) => r.email) } }, select: { email: true } })).map((u) => u.email));
  const domains = [...new Set(rows.filter((r) => !existing.has(r.email)).map((r) => r.email.split("@")[1]))];
  const verdict = new Map(await Promise.all(domains.map(async (d) => [d, await resolveDomain(d).catch((): DomainCheck => "unknown")] as const)));
  // If a domain that certainly takes mail also "fails", DNS itself is down: refuse nothing on its word.
  if ([...verdict.values()].includes("no") && (await resolveDomain(CONTROL_DOMAIN).catch((): DomainCheck => "unknown")) !== "yes") {
    for (const d of verdict.keys()) verdict.set(d, "unknown");
  }

  const results: RosterResult[] = [];
  const toCreate = [];
  for (const r of rows) {
    if (existing.has(r.email)) results.push({ line: r.line, name: r.name, email: r.email, status: "exists" });
    else if (verdict.get(r.email.split("@")[1]) === "no") results.push({ line: r.line, name: r.name, email: r.email, status: "bad-domain" });
    else toCreate.push(r);
  }
  const hashed = await Promise.all(toCreate.map(async (r) => ({ ...r, hash: await hashPassword(r.password) })));
  const created = await db.$transaction(async (tx) => {
    const out = [];
    for (const r of hashed) {
      const user = await tx.user.create({
        data: { name: r.name, email: r.email, password: r.hash, role: "STUDENT", locale: input.locale ?? "en", mustVerifyEmail: true, createdByTeacherId: teacher.id, apExams: subjects.length ? { create: subjects.map((s) => ({ subjectId: s.id })) } : undefined },
        select: { id: true, name: true, email: true, locale: true },
      });
      out.push({ ...r, user });
    }
    return out;
  });
  for (const c of created) {
    const sent = await sendTeacherCreatedAccountEmail(c.user, teacher.name).catch(() => "failed" as const);
    results.push({ line: c.line, name: c.name, email: c.email, status: "created", emailSent: sent === "sent" });
  }
  return { results: results.sort((a, b) => a.line - b.line), errors: [] };
}

/** The students a teacher created (all teacher-created students for an admin), newest first. */
export async function myCreatedStudents(teacher: { id: string; role: string }) {
  if (!isStaff(teacher)) return [];
  const rows = await db.user.findMany({
    where: isAdmin(teacher) ? { createdByTeacherId: { not: null } } : { createdByTeacherId: teacher.id },
    orderBy: { createdAt: "desc" },
    take: 1000,
    select: { id: true, name: true, email: true, createdAt: true, emailVerifiedAt: true, isActive: true, createdByTeacher: { select: { name: true } }, apExams: { select: { subject: { select: { name: true } } } }, _count: { select: { apAttempts: true } } },
  });
  return rows.map((r) => ({ id: r.id, name: r.name, email: r.email, createdAt: r.createdAt, verified: Boolean(r.emailVerifiedAt), isActive: r.isActive, teacherName: r.createdByTeacher?.name ?? "", subjects: r.apExams.map((e) => e.subject.name), attempts: r._count.apAttempts }));
}

/** "Send again" from the teacher's list: only for their own, still unverified students. */
export async function resendStudentVerification(teacher: Teacher, studentId: string) {
  if (!isStaff(teacher)) throw new RosterError("Only teachers can do this.");
  const student = await db.user.findFirst({ where: { id: studentId, ...(isAdmin(teacher) ? { createdByTeacherId: { not: null } } : { createdByTeacherId: teacher.id }) }, select: { id: true, name: true, email: true, emailVerifiedAt: true, locale: true, createdByTeacher: { select: { name: true } } } });
  if (!student) throw new RosterError("Student not found.");
  if (student.emailVerifiedAt) return "verified" as const;
  return sendTeacherCreatedAccountEmail(student, student.createdByTeacher?.name || teacher.name, true);
}

export { ROSTER_MAX_ROWS };
