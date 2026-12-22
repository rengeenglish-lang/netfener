import type { Metadata } from "next";
import { requireAdministrator } from "@/server/auth/context";
import { getLocale } from "@/lib/i18n-server";
import { GlassDashboard } from "@/components/prototype/GlassDashboard";

export const metadata: Metadata = {
  title: "Dashboard prototype",
  robots: { index: false, follow: false },
};

/**
 * A design prototype of the student dashboard in a dark "frosted glass and neon" style, filled with
 * sample data. Admins only, hidden from search engines, and separate from the real dashboards: it
 * reads nothing from a student's account and changes nothing.
 */
export default async function DashboardPrototypePage() {
  const [user, locale] = await Promise.all([requireAdministrator(), getLocale()]);
  return <GlassDashboard locale={locale} viewerName={user.name?.split(" ")[0] || "Ayşe"} />;
}
