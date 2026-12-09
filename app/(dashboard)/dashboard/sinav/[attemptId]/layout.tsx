import { ExamScreen } from "@/components/exam/ExamScreen";

/** Every page in this folder is a timed exam: it runs full screen under the exam lockdown. */
export default function Layout({ children }: { children: React.ReactNode }) {
  return <ExamScreen lang="tr">{children}</ExamScreen>;
}
