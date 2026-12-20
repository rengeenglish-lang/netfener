import "server-only";
import { OWNER_EMAIL, isAdmin, isApAdmin, isApStaff, isOwner } from "@/lib/roles";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import { forbidden, redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/server/db";
import { VIEW_AS_COOKIE, readViewAsToken } from "@/server/auth/view-as-token";

export { VIEW_AS_COOKIE, VIEW_AS_MAX_AGE, viewAsToken } from "@/server/auth/view-as-token";

const USER_SELECT = {
  id: true,
  email: true,
  name: true,
  role: true,
  alsoTeaches: true,
  isActive: true,
  phone: true,
  nationalId: true,
  birthDate: true,
  occupation: true,
  educationLevel: true,
  emailVerifiedAt: true,
  mustVerifyEmail: true,
  familyOwnerId: true,
  planChosenAt: true,
  locale: true,
} as const;

/** The signed-in person themselves, never someone they are viewing as. */
export const getRealUser = cache(async () => {
  const session = await auth();
  if (!session?.user?.id) return null;
  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      alsoTeaches: true,
      isActive: true,
      phone: true,
      nationalId: true,
      birthDate: true,
      occupation: true,
      educationLevel: true,
      emailVerifiedAt: true,
      mustVerifyEmail: true,
      familyOwnerId: true,
      planChosenAt: true,
      locale: true,
    },
  });
  if (!user || !user.isActive) return null;
  // The owner's account is the Super Admin even if it was registered after the role migration ran.
  if (user.email.toLowerCase() === OWNER_EMAIL && user.role !== "SUPER_ADMIN") {
    await db.user.update({ where: { id: user.id }, data: { role: "SUPER_ADMIN" } });
    return { ...user, role: "SUPER_ADMIN" as const };
  }
  return user;
});

/* ---------- "View as teacher": the Super Admin sees a teacher's panel as theirs, read-only ---------- */

/**
 * The user the page should be rendered for. Normally the signed-in person; for a Super Admin who
 * chose "view as" a teacher, that teacher, marked `viewingAs`. Viewing is read-only: a server
 * action (a save, a send, a mark) gets no user, so nothing can be done in the teacher's name.
 */
export const getAuthContext = cache(async () => {
  const real = await getRealUser();
  if (!real || !isOwner(real.role)) return real ? { ...real, viewingAs: null } : null;
  const teacherId = readViewAsToken((await cookies()).get(VIEW_AS_COOKIE)?.value, real.id);
  if (!teacherId) return { ...real, viewingAs: null };
  const teacher = await db.user.findFirst({ where: { id: teacherId, role: "TEACHER", isActive: true }, select: USER_SELECT });
  if (!teacher) return { ...real, viewingAs: null };
  if ((await headers()).get("next-action")) return null;
  return { ...teacher, viewingAs: { ownerId: real.id, ownerName: real.name } };
});

export async function requireStaff() {
  const user = await getAuthContext();
  if (!user) redirect("/sign-in");
  if (user.role !== "TEACHER" && !isAdmin(user.role)) forbidden();
  return user;
}

export async function requireAdministrator() {
  const user = await getAuthContext();
  if (!user) redirect("/sign-in");
  if (!isAdmin(user.role)) forbidden();
  return user;
}

/** The owner (Super Admin) only: admins, payment settings, legal documents, SEO, suggestions. */
export async function requireOwner() {
  const user = await getAuthContext();
  if (!user) redirect("/sign-in");
  if (!isOwner(user.role)) forbidden();
  return user;
}

/** Staff in the AP section: teachers, Level 3 admins, Level 2 admins and the owner. */
export async function requireApStaff() {
  const user = await getAuthContext();
  if (!user) redirect("/sign-in");
  if (!isApStaff(user.role)) forbidden();
  return user;
}

/** Admin powers in the AP section: Level 3 admins, Level 2 admins and the owner. */
export async function requireApAdmin() {
  const user = await getAuthContext();
  if (!user) redirect("/sign-in");
  if (!isApAdmin(user.role)) forbidden();
  return user;
}

export const AP_VIEW_COOKIE = "nf_ap_view";

/**
 * The AP dashboards' view switch: an admin who also teaches can work as a teacher (their own mocks
 * and students only). Returns the user as the AP pages and services should see them.
 */
export async function apViewer<T extends { role: string; alsoTeaches: boolean }>(user: T): Promise<T & { canSwitchView: boolean; teacherView: boolean }> {
  const canSwitchView = isApAdmin(user.role) && user.alsoTeaches;
  const teacherView = canSwitchView && (await cookies()).get(AP_VIEW_COOKIE)?.value === "teacher";
  return { ...user, role: teacherView ? "TEACHER" : user.role, canSwitchView, teacherView };
}
