import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { apViewer, requireApStaff } from "@/server/auth/context";
import { ClassExamError, monitor } from "@/server/services/ap-class-exams.service";
import { deleteAssignmentAction } from "@/app/actions/ap-class-exams";
import { LiveMonitor } from "@/components/ap/LiveMonitor";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Sınıf sınavı", "Class exam") };
}

/** One class exam: the live monitor (and controls for a live exam), then the results as they come. */
export default async function ClassExamPage({ params }: { params: Promise<{ id: string; examId: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await apViewer(await requireApStaff());
  const { id, examId } = await params;
  const view = await monitor(user, examId).catch((e) => {
    if (e instanceof ClassExamError) notFound();
    throw e;
  });
  if (view.courseId !== id) notFound();
  const when = (d: Date) => d.toLocaleString(locale === "tr" ? "tr-TR" : "en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Istanbul" });
  return (
    <main lang={locale} className="space-y-5">
      <Link href={`/admin/ap/kurslar/${id}#class-exams`} className="text-sm font-bold underline">← {view.courseName}</Link>
      <header>
        <p className="text-xs font-bold uppercase tracking-wide text-[color:var(--muted)]">{view.mode === "LIVE" ? L("Canlı sınıf sınavı", "Live class exam") : L("Son teslimli sınıf sınavı", "Class exam with a deadline")}</p>
        <h1 className="page-title">{view.title}</h1>
        <p className="page-copy mt-1">
          {view.mode === "SELF_PACED" ? `${view.opensAt ? `${L("Açılış", "Opens")}: ${when(view.opensAt)} · ` : ""}${view.dueAt ? `${L("Son teslim", "Due")}: ${when(view.dueAt)}` : ""}` : view.opensAt ? `${L("Planlanan", "Planned")}: ${when(view.opensAt)}` : null}
        </p>
      </header>
      <LiveMonitor initial={view} />
      <form action={deleteAssignmentAction.bind(null, id, examId)}>
        <button type="submit" className="text-sm font-bold text-red-700 underline">{L("Bu sınıf sınavını kaldır", "Remove this class exam")}</button>
        <span className="ml-2 text-xs text-[color:var(--muted)]">{L("Çözülmüş denemeler ve sonuçlar kalır.", "Attempts and results already taken stay.")}</span>
      </form>
    </main>
  );
}
