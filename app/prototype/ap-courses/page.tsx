import type { Metadata } from "next";
import { requireAdministrator } from "@/server/auth/context";
import { getLocale } from "@/lib/i18n-server";
import { ApCoursesPrototype } from "@/components/prototype/ApCoursesPrototype";

export const metadata: Metadata = {
  title: "AP courses prototype",
  robots: { index: false, follow: false },
};

/**
 * A design prototype of the teacher's "My AP courses" page in a light frosted-glass style with a dark
 * teal sidebar, filled with sample classes. Admins only, hidden from search engines, and separate from
 * the real page (/admin/ap/kurslar): it reads no course data and changes nothing.
 */
export default async function ApCoursesPrototypePage() {
  const [user, locale] = await Promise.all([requireAdministrator(), getLocale()]);
  return <ApCoursesPrototype locale={locale} viewerName={user.name || "Teacher"} />;
}
