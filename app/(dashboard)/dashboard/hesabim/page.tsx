import type { Metadata } from "next";
import Link from "next/link";
import { getAuthContext } from "@/server/auth/context";
import { getActiveGoal } from "@/server/services/diagnostic-goals.service";
import { examFamilyForCode } from "@/lib/diagnostics/exam-family";
import { SectionHub } from "@/components/dashboard/SectionHub";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Hesabım", "My Account") };
}

export default async function Page() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  const goal = await getActiveGoal(user.id);
  return (
    <>
      <Link href="/dashboard/cihazlar" className="mb-4 inline-flex items-center gap-2 text-sm font-bold underline">{L("Cihazlarım ve oturumlar", "My devices and sessions")}</Link>
      <SectionHub id="hesabim" examFamily={goal ? examFamilyForCode(goal.examType.code) : null} />
    </>
  );
}
