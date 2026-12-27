import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, Circle } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { dateToDayKey, dayKey } from "@/lib/coaching/time";
import { getCoachingProfile, type CoachingProfileRow } from "@/server/services/coaching/profile.service";
import { syncTaskCompletion } from "@/server/services/coaching/plan.service";
import { settlePrescriptions, studentPrescriptions, STUDENT_PLAN_HREF } from "@/server/services/coaching/prescriptions.service";
import { finishPlanAction, tickPlanTaskAction } from "@/app/actions/prescriptions";
import { startTaskAction } from "@/app/actions/coaching";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Öğretmen planım", "My teacher's plan") };
}

/** The study plan the student's teacher gave after a lesson; ticking every task (or "Planı tamamladım") opens the next one. */
export default async function TeacherPlanPage() {
  const user = await getAuthContext();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(STUDENT_PLAN_HREF)}`);
  const profile = await getCoachingProfile(user.id);
  const tz = profile?.timezone ?? "Europe/Istanbul";
  // Students without a Koçluk profile: finished lessons and tests still tick their tasks.
  if (!profile) await syncTaskCompletion({ userId: user.id, timezone: tz } as CoachingProfileRow, dayKey(new Date(), tz));
  await settlePrescriptions(user.id);
  const [{ active, queued, completed }, locale] = await Promise.all([studentPrescriptions(user.id), getLocale()]);
  const L = (tr: string, en: string) => t(locale, tr, en);
  const dateLabel = (d: Date) => new Date(`${dateToDayKey(d)}T12:00:00Z`).toLocaleDateString(locale === "en" ? "en-GB" : "tr-TR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
  const done = active ? active.tasks.filter((task) => task.status === "DONE").length : 0;

  return (
    <div>
      <p className="eyebrow">{L("Koçluk", "Coaching")}</p>
      <h1 className="page-title">{L("Öğretmen planım", "My teacher's plan")}</h1>
      <p className="page-copy">{L("Öğretmenin derslerden sonra sana özel bir çalışma planı verir. Görevleri bitirdikçe işaretle; plan tamamlanınca sıradaki plan açılır.", "After lessons your teacher gives you a study plan of your own. Tick tasks as you finish them; when the plan is complete, the next one opens.")}</p>

      {!active ? (
        <section className="dashboard-panel mt-8">
          <p className="font-semibold">{L("Şu an aktif bir öğretmen planın yok.", "You don't have an active teacher plan right now.")}</p>
          <p className="mt-1 text-sm text-[color:var(--muted)]">{L("Bir sonraki dersinden sonra öğretmenin sana yeni bir plan verecek.", "Your teacher will give you a new plan after your next lesson.")}</p>
        </section>
      ) : (
        <section className="dashboard-panel mt-8">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-lg font-bold">{L(`${active.teacher.name} tarafından`, `From ${active.teacher.name}`)}{active.liveSession ? ` · ${active.liveSession.title}` : ""}</h2>
            <span className="text-sm font-bold text-[color:var(--accent-strong)]">{done}/{active.tasks.length} {L("tamam", "done")}</span>
          </div>
          {active.note ? <p className="mt-3 rounded-xl bg-[color:var(--canvas)] p-3 text-sm"><strong>{L("Öğretmeninin notu:", "Your teacher's note:")}</strong> {active.note}</p> : null}
          <ul className="mt-4 divide-y divide-[color:var(--border)]">
            {active.tasks.map((task) => {
              const isDone = task.status === "DONE";
              return (
                <li key={task.id} className="flex flex-wrap items-center gap-3 py-3">
                  <form action={tickPlanTaskAction}>
                    <input type="hidden" name="taskId" value={task.id} />
                    <input type="hidden" name="done" value={isDone ? "0" : "1"} />
                    <button type="submit" aria-label={isDone ? L("İşareti kaldır", "Untick") : L("Tamamladım olarak işaretle", "Mark as done")} className="text-[color:var(--accent-strong)]">
                      {isDone ? <CheckCircle2 size={24} aria-hidden="true" /> : <Circle size={24} aria-hidden="true" />}
                    </button>
                  </form>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-sm font-semibold ${isDone ? "line-through opacity-60" : ""}`}>{task.title}</span>
                    <span className="block text-xs text-[color:var(--muted)]">{dateLabel(task.date)} · {task.minutes} {L("dk", "min")}{task.detail ? ` · ${task.detail}` : ""}</span>
                  </span>
                  {!isDone ? (
                    <form action={startTaskAction.bind(null, task.id)}>
                      <button type="submit" className="ghost-button text-sm">{L("Başla", "Start")}</button>
                    </form>
                  ) : null}
                </li>
              );
            })}
          </ul>
          <form action={finishPlanAction} className="mt-5">
            <input type="hidden" name="prescriptionId" value={active.id} />
            <button type="submit" className="primary-button">{L("Planı tamamladım", "I finished the plan")}</button>
          </form>
          {queued ? <p className="mt-3 text-sm text-[color:var(--muted)]">{L(`Sırada ${queued} plan daha var; bu planı tamamlayınca açılır.`, `${queued} more plan(s) are waiting; the next opens when you finish this one.`)}</p> : null}
        </section>
      )}

      {completed.length ? (
        <section className="mt-8">
          <h2 className="text-lg font-bold">{L("Tamamladığın planlar", "Plans you completed")}</h2>
          <ul className="mt-3 space-y-2">
            {completed.map((plan) => (
              <li key={plan.id} className="text-sm">✅ {plan.teacher.name} · {plan._count.tasks} {L("görev", "tasks")}{plan.completedAt ? ` · ${plan.completedAt.toLocaleDateString(locale === "en" ? "en-GB" : "tr-TR", { timeZone: "Europe/Istanbul" })}` : ""}</li>
            ))}
          </ul>
        </section>
      ) : null}
      <p className="mt-8 text-sm"><Link href="/dashboard/kocluk" className="font-semibold text-[color:var(--accent-strong)]">{L("Koçluk paneline git →", "Go to Koçluk →")}</Link></p>
    </div>
  );
}
