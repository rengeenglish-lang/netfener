import type { Metadata } from "next";
import { getAuthContext } from "@/server/auth/context";
import { getActiveGoal } from "@/server/services/diagnostic-goals.service";
import { examFamilyForCode } from "@/lib/diagnostics/exam-family";
import { SectionHub } from "@/components/dashboard/SectionHub";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Sözlük ve araçlar", "Dictionary and tools") };
}

export default async function Page() {
  const user = await getAuthContext();
  if (!user) return null;
  const goal = await getActiveGoal(user.id);
  return <SectionHub id="araclar" examFamily={goal ? examFamilyForCode(goal.examType.code) : null} />;
}
