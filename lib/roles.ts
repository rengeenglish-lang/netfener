/**
 * Who may do what. Roles:
 * - SUPER_ADMIN: the owner. Everything, including the owner tools (admins, payment settings,
 *   legal documents, SEO, the suggestion inbox).
 * - ADMIN: a Level 2 admin. Everything except the owner tools.
 * - AP_ADMIN: a Level 3 admin. Runs the AP section only (mocks, teachers, students, results, notices).
 * - TEACHER, STUDENT.
 */
type MaybeRole = string | null | undefined;

/** The owner's sign-in address: this account is always the Super Admin. */
export const OWNER_EMAIL = "cansnicel@gmail.com";

/** The owner (Super Admin). */
export const isOwner = (role: MaybeRole) => role === "SUPER_ADMIN";
/** Level 2 and the owner: the whole site except the owner tools. */
export const isAdmin = (role: MaybeRole) => role === "ADMIN" || role === "SUPER_ADMIN";
/** Admin powers inside the AP section: Level 3, Level 2 and the owner. */
export const isApAdmin = (role: MaybeRole) => role === "AP_ADMIN" || isAdmin(role);
/** Staff outside AP (teacher panel and up). Level 3 admins are not staff outside AP. */
export const isStaffRole = (role: MaybeRole) => role === "TEACHER" || isAdmin(role);
/** Anyone who works in the AP section as staff. */
export const isApStaff = (role: MaybeRole) => role === "TEACHER" || isApAdmin(role);

/** Admin paths a Level 3 admin may open; everything else under /admin sends them to their AP dashboard. */
export const AP_ADMIN_PATHS = ["/admin/ap"];
export const apAdminMayOpen = (path: string) => AP_ADMIN_PATHS.some((p) => path === p || path.startsWith(`${p}/`));

export const ROLE_LABEL: Record<string, [string, string]> = {
  SUPER_ADMIN: ["Süper yönetici", "Super Admin"],
  ADMIN: ["Yönetici (Seviye 2)", "Level 2 Admin"],
  AP_ADMIN: ["AP yöneticisi (Seviye 3)", "Level 3 Admin (AP)"],
  TEACHER: ["Öğretmen", "Teacher"],
  STUDENT: ["Öğrenci", "Student"],
};
