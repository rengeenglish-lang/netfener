import "server-only";
import { db } from "@/server/db";
import { hashPassword } from "@/server/auth/password";
import { isOwner } from "@/lib/roles";

/** Levels the Super Admin can hand out. The Super Admin role itself is not handed out here. */
export const ADMIN_LEVELS = ["ADMIN", "AP_ADMIN"] as const;
export type AdminLevel = (typeof ADMIN_LEVELS)[number];
export const PASSWORD_MIN = 10;

export class AdminLevelError extends Error {}

type Actor = { id: string; role: string };

function owner(actor: Actor) {
  if (!isOwner(actor.role)) throw new AdminLevelError("Yöneticileri yalnızca süper yönetici yönetebilir.");
}

/** Every active teacher, for the Super Admin's "view their panel". */
export async function listTeachersForViewing(actor: Actor) {
  owner(actor);
  return db.user.findMany({ where: { role: "TEACHER", isActive: true }, orderBy: { name: "asc" }, take: 1000, select: { id: true, name: true, email: true } });
}

/** Approved, active AP teachers (teacher role, with an AP subject or an AP mock) for the "make admin" picker. */
export async function listApTeacherCandidates(actor: Actor) {
  owner(actor);
  return db.user.findMany({
    where: { role: "TEACHER", isActive: true, OR: [{ apExams: { some: {} } }, { apMocks: { some: {} } }] },
    orderBy: { name: "asc" },
    take: 500,
    select: { id: true, name: true, email: true },
  });
}

export async function listAdmins(actor: Actor) {
  owner(actor);
  return db.user.findMany({
    where: { role: { in: ["SUPER_ADMIN", "ADMIN", "AP_ADMIN"] } },
    orderBy: [{ role: "asc" }, { name: "asc" }],
    select: { id: true, name: true, email: true, role: true, alsoTeaches: true, isActive: true, createdAt: true },
  });
}

/**
 * Makes someone an admin. An existing account (by email) is promoted; otherwise a new account is
 * created with the password given (the Super Admin passes it on; it is never emailed).
 */
export async function makeAdmin(actor: Actor, input: { name: string; email: string; password?: string; level: string; alsoTeaches: boolean }) {
  owner(actor);
  const level = (ADMIN_LEVELS as readonly string[]).includes(input.level) ? (input.level as AdminLevel) : null;
  if (!level) throw new AdminLevelError("Geçerli bir yönetici seviyesi seçin.");
  const email = input.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new AdminLevelError("Geçerli bir e-posta adresi girin.");
  const existing = await db.user.findUnique({ where: { email }, select: { id: true, role: true } });
  if (existing) {
    if (existing.role === "SUPER_ADMIN") throw new AdminLevelError("Süper yöneticinin seviyesi buradan değiştirilemez.");
    await db.user.update({ where: { id: existing.id }, data: { role: level, alsoTeaches: input.alsoTeaches, isActive: true } });
    return { id: existing.id, created: false };
  }
  const name = input.name.trim();
  if (name.length < 2) throw new AdminLevelError("Yeni hesap için ad soyad girin.");
  const password = input.password ?? "";
  if (password.length < PASSWORD_MIN || password.length > 128) throw new AdminLevelError(`Yeni hesap için en az ${PASSWORD_MIN} karakterlik bir şifre belirleyin.`);
  const user = await db.user.create({
    data: { name, email, password: await hashPassword(password), role: level, alsoTeaches: input.alsoTeaches, emailVerifiedAt: new Date(), planChosenAt: new Date() },
    select: { id: true },
  });
  return { id: user.id, created: true };
}

export async function setAdminLevel(actor: Actor, userId: string, level: string, alsoTeaches: boolean) {
  owner(actor);
  const target = await db.user.findUnique({ where: { id: userId }, select: { role: true } });
  if (!target || !["ADMIN", "AP_ADMIN"].includes(target.role)) throw new AdminLevelError("Yönetici bulunamadı.");
  if (!(ADMIN_LEVELS as readonly string[]).includes(level)) throw new AdminLevelError("Geçerli bir yönetici seviyesi seçin.");
  await db.user.update({ where: { id: userId }, data: { role: level as AdminLevel, alsoTeaches } });
}

/** Takes the admin role away: a teaching admin stays a teacher, anyone else becomes a student. */
export async function removeAdmin(actor: Actor, userId: string) {
  owner(actor);
  if (userId === actor.id) throw new AdminLevelError("Kendi yetkinizi kaldıramazsınız.");
  const target = await db.user.findUnique({ where: { id: userId }, select: { role: true, alsoTeaches: true } });
  if (!target || !["ADMIN", "AP_ADMIN"].includes(target.role)) throw new AdminLevelError("Yönetici bulunamadı.");
  await db.user.update({ where: { id: userId }, data: { role: target.alsoTeaches ? "TEACHER" : "STUDENT", alsoTeaches: false } });
}
