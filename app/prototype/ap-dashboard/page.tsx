import type { Metadata } from "next";
import { requireAdministrator } from "@/server/auth/context";
import { getLocale } from "@/lib/i18n-server";
import { ApDashboardPrototype } from "@/components/prototype/ApDashboardPrototype";

export const metadata: Metadata = {
  title: "AP dashboard prototype",
  robots: { index: false, follow: false },
};

/**
 * A design prototype of the student's AP dashboard ("My AP mocks") in a bright blue, file-drive style:
 * quick-access folder cards and a table of mocks. Sample data only. Admins only, hidden from search
 * engines, and separate from the real page (/dashboard/ap): it reads and changes nothing.
 */
export default async function ApDashboardPrototypePage() {
  const [user, locale] = await Promise.all([requireAdministrator(), getLocale()]);
  return <ApDashboardPrototype locale={locale} viewerName={user.name?.split(" ")[0] || "Ayşe"} />;
}
