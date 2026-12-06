import { redirect } from "next/navigation";
import "@/components/kids/kids.css";
import { getAuthContext } from "@/server/auth/context";
import { KIDS_HOME } from "@/lib/kids";

/** Çocuk Alanı is for signed-in learners; guests sign up first and come straight back. */
export default async function KidsLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthContext();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(KIDS_HOME)}`);
  return <div className="kids-area">{children}</div>;
}
