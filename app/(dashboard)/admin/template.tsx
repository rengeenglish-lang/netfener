import { redirect } from "next/navigation";
import { apAdminMayOpen } from "@/lib/roles";
import { getAuthContext } from "@/server/auth/context";
import { requestPath } from "@/server/auth/request-path";

/**
 * Runs on every navigation inside /admin (a layout does not re-render between its pages), so a
 * Level 3 admin who follows any link outside the AP section is sent back to their AP dashboard.
 */
export default async function AdminTemplate({ children }: { children: React.ReactNode }) {
  const user = await getAuthContext();
  if (user?.role === "AP_ADMIN" && !apAdminMayOpen(await requestPath())) redirect("/admin/ap");
  return <>{children}</>;
}
