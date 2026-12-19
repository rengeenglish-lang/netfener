import { ExamScreen } from "@/components/exam/ExamScreen";
import { getLocale } from "@/lib/i18n-server";

/** Every page in this folder is a timed exam: it runs full screen under the exam lockdown. */
export default async function Layout({ children }: { children: React.ReactNode }) {
  return <ExamScreen lang={await getLocale()}>{children}</ExamScreen>;
}
