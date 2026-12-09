import { getAuthContext } from "@/server/auth/context";
import { ExamLockdown } from "@/components/exam/ExamLockdown";

/** Wraps an exam runner in the lockdown, watermarked with the signed-in user's email. */
export async function ExamScreen({ lang, children }: { lang: "tr" | "en"; children: React.ReactNode }) {
  const user = await getAuthContext().catch(() => null);
  return <ExamLockdown lang={lang} watermark={user?.email ?? null}>{children}</ExamLockdown>;
}
