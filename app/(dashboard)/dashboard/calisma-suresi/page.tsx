import { redirect } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { StudyTimeHistory } from "@/components/dashboard/StudyTimeHistory";
export const metadata = { title: "Çalışma Sürem" };
export default async function StudyTimePage({ searchParams }: { searchParams: Promise<{ studyPage?: string }> }) {
  const user = await getAuthContext(true);
  if (!user) redirect("/sign-in");
  const requested = Number((await searchParams).studyPage);
  const page = Number.isInteger(requested) && requested > 0 ? Math.min(requested, 10000) : 1;
  return <main><h1 className="page-title">Çalışma Sürem</h1><p className="page-copy">Günlük emeğini ve her çalışma oturumunu takip et.</p><StudyTimeHistory userId={user.id} page={page} /></main>;
}
