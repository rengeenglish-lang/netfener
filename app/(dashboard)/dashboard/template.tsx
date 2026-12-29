import { redirect } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { requestPath } from "@/server/auth/request-path";

/** Student pages a Level 3 admin may still open: their notifications and their profile. */
const AP_ADMIN_DASHBOARD_PAGES = ["/dashboard/notifications", "/dashboard/profile"];

/** Level 3 admins have no student dashboard: their home is the AP admin dashboard. Runs on every navigation. */
export default async function DashboardTemplate({ children }: { children: React.ReactNode }) {
  const user = await getAuthContext();
  if (user?.role === "AP_ADMIN") {
    const path = await requestPath();
    if (!AP_ADMIN_DASHBOARD_PAGES.some((p) => path === p || path.startsWith(`${p}/`))) redirect("/admin/ap");
  }
  return <>{children}</>;
}
