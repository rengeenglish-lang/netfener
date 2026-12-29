import "server-only";
import { db } from "@/server/db";
import { hashPassword } from "@/server/auth/password";
import { isApAdmin } from "@/lib/roles";
import { notify } from "@/server/services/notifications.service";

/**
 * AP teachers, managed by AP admins (Level 3 and up). An "AP teacher" is a teacher account that has
 * added an AP subject or owns an AP mock; AP admins may add and revoke only those, so a Level 3 admin
 * can never touch a teacher who works in the rest of Netfener.
 */
export class ApTeacherError extends Error {}
export const PASSWORD_MIN = 8;

type Actor = { id: string; role: string };
const AP_TEACHER = { role: "TEACHER" as const, OR: [{ apExams: { some: {} } }, { apMocks: { some: {} } }] };

function apAdmin(actor: Actor) {
  if (!isApAdmin(actor.role)) throw new ApTeacherError("Bunu yalnızca AP yöneticileri yapabilir.");
}

export async function listApTeachers(actor: Actor) {
  apAdmin(actor);
  const rows = await db.user.findMany({
    where: AP_TEACHER,
    orderBy: { name: "asc" },
    take: 500,
    select: {
      id: true, name: true, email: true, isActive: true, createdAt: true,
      apExams: { select: { subject: { select: { name: true } } } },
      _count: { select: { apMocks: true } },
    },
  });
  return rows.map((r) => ({ id: r.id, name: r.name, email: r.email, isActive: r.isActive, createdAt: r.createdAt, subjects: r.apExams.map((e) => e.subject.name), mocks: r._count.apMocks }));
}

/**
 * Makes someone an AP teacher for the chosen subjects. An existing student account is promoted; a new
 * account is created with the given password (the admin passes it on).
 */
export async function addApTeacher(actor: Actor, input: { email: string; name?: string; password?: string; subjectIds: string[] }) {
  apAdmin(actor);
  const email = input.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApTeacherError("Geçerli bir e-posta adresi girin.");
  const subjects = await db.apSubject.findMany({ where: { id: { in: input.subjectIds } }, select: { id: true } });
  if (!subjects.length) throw new ApTeacherError("En az bir AP dersi seçin.");
  const existing = await db.user.findUnique({ where: { email }, select: { id: true, role: true } });
  let userId: string;
  let created = false;
  if (existing) {
    if (existing.role !== "STUDENT" && existing.role !== "TEACHER") throw new ApTeacherError("Bu hesap bir yönetici hesabı; seviyesini süper yönetici değiştirir.");
    await db.user.update({ where: { id: existing.id }, data: { role: "TEACHER", isActive: true } });
    userId = existing.id;
  } else {
    const name = (input.name ?? "").trim();
    if (name.length < 2) throw new ApTeacherError("Yeni hesap için ad soyad girin.");
    const password = input.password ?? "";
    if (password.length < PASSWORD_MIN || password.length > 128) throw new ApTeacherError(`Yeni hesap için en az ${PASSWORD_MIN} karakterlik bir şifre belirleyin.`);
    const user = await db.user.create({ data: { name, email, password: await hashPassword(password), role: "TEACHER", emailVerifiedAt: new Date(), planChosenAt: new Date() }, select: { id: true } });
    userId = user.id;
    created = true;
  }
  await db.userApExam.createMany({ data: subjects.map((s) => ({ userId, subjectId: s.id })), skipDuplicates: true });
  await notify(userId, { category: "ACCOUNT", title: "AP öğretmeni oldunuz", body: "Netfener AP bölümünde deneme yazabilir ve öğrencilerinizi değerlendirebilirsiniz.", href: "/admin/ap", en: { title: "You are now an AP teacher", body: "You can write mocks and mark your students in Netfener's AP section." } }).catch(() => undefined);
  return { id: userId, created };
}

/**
 * Revokes AP teaching: the teacher's AP subjects are removed and their draft mocks archived. The
 * account becomes a student unless it also teaches outside AP (a programme cohort), which only
 * Level 2 admins manage. Marks, results and published mocks stay.
 */
export async function revokeApTeacher(actor: Actor, teacherId: string) {
  apAdmin(actor);
  const teacher = await db.user.findFirst({ where: { id: teacherId, ...AP_TEACHER }, select: { id: true, _count: { select: { teachingCohorts: true } } } });
  if (!teacher) throw new ApTeacherError("AP öğretmeni bulunamadı.");
  const keepsTeaching = teacher._count.teachingCohorts > 0;
  await db.$transaction([
    db.userApExam.deleteMany({ where: { userId: teacher.id } }),
    db.apMock.updateMany({ where: { ownerTeacherId: teacher.id, status: { in: ["DRAFT", "REVIEW"] } }, data: { status: "ARCHIVED" } }),
    ...(keepsTeaching ? [] : [db.user.update({ where: { id: teacher.id }, data: { role: "STUDENT" } })]),
  ]);
  return { keepsTeaching };
}

export const NOTICE_AUDIENCES = ["students", "teachers", "everyone", "one"] as const;
export type NoticeAudience = (typeof NOTICE_AUDIENCES)[number];
const NOTICE_MAX_RECIPIENTS = 5000;

/**
 * An AP admin's notice: an in-app notification (and phone push where enabled) to AP students (all, or
 * one subject's), AP teachers, both, or one person by email. Returns how many were told.
 */
export async function sendApNotice(actor: Actor, input: { audience: string; subjectId?: string | null; email?: string | null; title: string; body: string; href?: string | null }) {
  apAdmin(actor);
  const title = input.title.trim();
  const body = input.body.trim();
  if (title.length < 3 || title.length > 120) throw new ApTeacherError("Başlık 3–120 karakter olmalı.");
  if (body.length > 1000) throw new ApTeacherError("Mesaj en fazla 1000 karakter olabilir.");
  const href = input.href && input.href.startsWith("/") ? input.href.slice(0, 300) : null;
  const audience = (NOTICE_AUDIENCES as readonly string[]).includes(input.audience) ? (input.audience as NoticeAudience) : null;
  if (!audience) throw new ApTeacherError("Alıcıları seçin.");
  let ids: string[] = [];
  if (audience === "one") {
    const user = await db.user.findUnique({ where: { email: (input.email ?? "").trim().toLowerCase() }, select: { id: true, role: true, apExams: { select: { subjectId: true }, take: 1 } } });
    // Only people in AP: a Level 3 admin cannot message the rest of Netfener.
    if (!user || (!user.apExams.length && !isApAdmin(user.role))) throw new ApTeacherError("Bu e-postayla AP’de bir hesap yok.");
    ids = [user.id];
  } else {
    const subject = input.subjectId ? { subjectId: input.subjectId } : {};
    const roles = audience === "students" ? ["STUDENT"] : audience === "teachers" ? ["TEACHER"] : ["STUDENT", "TEACHER"];
    const rows = await db.userApExam.findMany({ where: { ...subject, user: { isActive: true, role: { in: roles as never } } }, select: { userId: true }, distinct: ["userId"], take: NOTICE_MAX_RECIPIENTS });
    ids = rows.map((r) => r.userId);
  }
  for (const id of ids) await notify(id, { category: "LESSON", title, body: body || null, href }).catch(() => undefined);
  return ids.length;
}
