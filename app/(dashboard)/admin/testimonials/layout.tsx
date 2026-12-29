import { requireAdministrator } from "@/server/auth/context";

/** Sales and marketing records: administrators only (teachers do not see or change them). */
export default async function AdminOnlyLayout({ children }: { children: React.ReactNode }) {
  await requireAdministrator();
  return children;
}
