import type { Metadata } from "next";
import { requireAdministrator } from "@/server/auth/context";
import { getLocale } from "@/lib/i18n-server";
import { TeacherDrivePrototype } from "@/components/prototype/DriveDashboards";

export const metadata: Metadata = {
  title: "Teacher dashboard prototype",
  robots: { index: false, follow: false },
};

/**
 * A design prototype of the Netfener teacher dashboard in a bright blue file-drive style, with sample
 * data. Admins only, hidden from search engines, and separate from the real dashboard: it reads and
 * changes nothing.
 */
export default async function TeacherDashboardPrototypePage() {
  const [user, locale] = await Promise.all([requireAdministrator(), getLocale()]);
  return <TeacherDrivePrototype locale={locale} viewerName={user.name?.split(" ")[0] || "Ayşe"} />;
}
