import type { Metadata } from "next";
import Link from "next/link";
import { getAuthContext } from "@/server/auth/context";
import { getActiveGoal } from "@/server/services/diagnostic-goals.service";
import { examFamilyForCode } from "@/lib/diagnostics/exam-family";
import { SectionHub } from "@/components/dashboard/SectionHub";

export const metadata: Metadata = { title: "Hesabım" };

export default async function Page() {
  const user = await getAuthContext();
  if (!user) return null;
  const goal = await getActiveGoal(user.id);
  return (
    <>
      <Link href="/dashboard/cihazlar" className="mb-4 inline-flex items-center gap-2 text-sm font-bold underline">Cihazlarım ve oturumlar</Link>
      <SectionHub id="hesabim" examFamily={goal ? examFamilyForCode(goal.examType.code) : null} />
    </>
  );
}
