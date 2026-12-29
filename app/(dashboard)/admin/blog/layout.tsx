import { requireAdministrator } from "@/server/auth/context";

/** The blog is written and published by administrators only (teachers do not see or change it). */
export default async function AdminOnlyLayout({ children }: { children: React.ReactNode }) {
  await requireAdministrator();
  return children;
}
