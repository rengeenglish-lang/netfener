import { apAdminMayOpen, isApStaff } from "@/lib/roles";
import { forbidden, redirect } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { requestPath } from "@/server/auth/request-path";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthContext();
  if (!user || !isApStaff(user.role)) forbidden();
  // Level 3 admins run the AP section only: anything else under /admin goes to their AP dashboard.
  if (user.role === "AP_ADMIN") {
    const path = await requestPath();
    if (!apAdminMayOpen(path)) redirect("/admin/ap");
  }

  return <div>{children}</div>;
}
