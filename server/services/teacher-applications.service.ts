import "server-only";
import { isAdmin as isAdminRole } from "@/lib/roles";
import { db } from "@/server/db";
import { notify } from "@/server/services/notifications.service";

type Viewer = { id: string; role: string };
const isAdmin = (u: Viewer) => isAdminRole(u.role);
const clean = (v: unknown, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

export const TEACHER_APPLICATION_HREF = "/dashboard/ogretmen-basvurusu";
export const TEACHER_APPLICATIONS_ADMIN = "/admin/ogretmen-basvurulari";

/**
 * Checks the teacher fields of the sign-up form; null when something required is missing.
 * `subjects` are the picked choices; `other` is free text for anything not in the list.
 */
export function teacherApplicationInput(form: { institution: unknown; subjects: unknown; other?: unknown; note?: unknown }) {
  const institution = clean(form.institution, 160);
  const picked = (Array.isArray(form.subjects) ? form.subjects : [form.subjects]).map((s) => clean(s, 120).replace(/,/g, " ")).filter(Boolean);
  const other = clean(form.other, 200);
  const subjects = [...new Set(picked)].slice(0, 40).join(", ") + (other ? `${picked.length ? ", " : ""}Diğer: ${other.replace(/,/g, ";")}` : "");
  if (institution.length < 2 || subjects.length < 2) return null;
  return { institution, subjects: subjects.slice(0, 2000), note: clean(form.note, 1000) || null };
}

/** The listed choices back from the stored text (the "Diğer" part is left out). */
export function pickedSubjects(subjects: string) {
  return subjects.split(", ").filter((s) => s && !s.startsWith("Diğer: "));
}

/**
 * Files a teacher application for an account (sign-up, or later from the account). The account
 * stays a normal one until an admin approves; admins are told.
 */
export async function applyAsTeacher(userId: string, input: { institution: string; subjects: string; note: string | null }) {
  const user = await db.user.findUnique({ where: { id: userId }, select: { name: true, role: true } });
  if (!user || user.role !== "STUDENT") return null;
  const app = await db.teacherApplication.upsert({
    where: { userId },
    create: { userId, ...input },
    update: { ...input, status: "PENDING", decidedAt: null, decidedById: null, createdAt: new Date() },
  });
  const admins = await db.user.findMany({ where: { role: { in: ["ADMIN", "SUPER_ADMIN"] }, isActive: true }, select: { id: true } });
  await Promise.all(
    admins.map((a) =>
      notify(a.id, { title: "Yeni öğretmen başvurusu", body: `${user.name} (${input.institution}) öğretmen olarak kaydolmak istiyor.`, href: TEACHER_APPLICATIONS_ADMIN, category: "ADMIN", key: "teacher-applications" }).catch(() => undefined),
    ),
  );
  return app;
}

export async function myTeacherApplication(userId: string) {
  return db.teacherApplication.findUnique({ where: { userId } });
}

export async function listTeacherApplications(viewer: Viewer) {
  if (!isAdmin(viewer)) return [];
  return db.teacherApplication.findMany({
    include: { user: { select: { name: true, email: true, phone: true, role: true, emailVerifiedAt: true } } },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: 200,
  });
}

/** Admins only: approve (the account becomes a TEACHER) or reject. The applicant is notified. */
export async function decideTeacherApplication(viewer: Viewer, userId: string, approve: boolean) {
  if (!isAdmin(viewer)) throw new Error("Bu işlem için yönetici olmalısın.");
  const app = await db.teacherApplication.findUnique({ where: { userId }, include: { user: { select: { role: true } } } });
  if (!app || app.status !== "PENDING") return false;
  await db.$transaction(async (tx) => {
    await tx.teacherApplication.update({ where: { userId }, data: { status: approve ? "APPROVED" : "REJECTED", decidedById: viewer.id, decidedAt: new Date() } });
    // Only a plain account is promoted; staff roles are never changed here.
    if (approve && app.user.role === "STUDENT") {
      await tx.user.update({ where: { id: userId }, data: { role: "TEACHER" } });
      // The AP exams the teacher picked are added to their account, so their AP area and reports are ready.
      const ap = await tx.apSubject.findMany({ where: { name: { in: pickedSubjects(app.subjects) } }, select: { id: true } });
      if (ap.length) await tx.userApExam.createMany({ data: ap.map((s) => ({ userId, subjectId: s.id })), skipDuplicates: true });
    }
  });
  await notify(userId, approve
    ? { title: "Öğretmen hesabın onaylandı", body: "Artık öğretmen panelini kullanabilirsin: AP denemeleri, değerlendirme ve raporlar.", href: "/admin/ap", category: "ACCOUNT", key: "teacher-application", en: { title: "Your teacher account was approved", body: "You can now use the teacher panel: AP mocks, marking and reports." } }
    : { title: "Öğretmen başvurun onaylanmadı", body: "Hesabın öğrenci hesabı olarak devam ediyor. Sorun için bize yazabilirsin.", href: TEACHER_APPLICATION_HREF, category: "ACCOUNT", key: "teacher-application", en: { title: "Your teacher application wasn't approved", body: "Your account continues as a student account. Write to us if there's a problem." } },
  ).catch(() => undefined);
  return true;
}
