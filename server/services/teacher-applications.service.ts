import "server-only";
import { db } from "@/server/db";
import { notify } from "@/server/services/notifications.service";

type Viewer = { id: string; role: string };
const isAdmin = (u: Viewer) => u.role === "ADMIN" || u.role === "SUPER_ADMIN";
const clean = (v: unknown, max: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

export const TEACHER_APPLICATION_HREF = "/dashboard/ogretmen-basvurusu";
export const TEACHER_APPLICATIONS_ADMIN = "/admin/ogretmen-basvurulari";

/** Checks the teacher fields of the sign-up form; null when something required is missing. */
export function teacherApplicationInput(form: { institution: unknown; subjects: unknown; note?: unknown }) {
  const institution = clean(form.institution, 160);
  const subjects = clean(form.subjects, 300);
  if (institution.length < 2 || subjects.length < 2) return null;
  return { institution, subjects, note: clean(form.note, 1000) || null };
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
    if (approve && app.user.role === "STUDENT") await tx.user.update({ where: { id: userId }, data: { role: "TEACHER" } });
  });
  await notify(userId, approve
    ? { title: "Öğretmen hesabın onaylandı", body: "Artık öğretmen panelini kullanabilirsin: AP denemeleri, değerlendirme ve raporlar.", href: "/admin/ap", category: "ACCOUNT", key: "teacher-application" }
    : { title: "Öğretmen başvurun onaylanmadı", body: "Hesabın öğrenci hesabı olarak devam ediyor. Sorun için bize yazabilirsin.", href: TEACHER_APPLICATION_HREF, category: "ACCOUNT", key: "teacher-application" },
  ).catch(() => undefined);
  return true;
}
