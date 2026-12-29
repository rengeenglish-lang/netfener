import { isAdmin } from "@/lib/roles";
import { forbidden } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
export default async function GroupAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getAuthContext();
  if (!isAdmin(user?.role)) forbidden();
  return children;
}
