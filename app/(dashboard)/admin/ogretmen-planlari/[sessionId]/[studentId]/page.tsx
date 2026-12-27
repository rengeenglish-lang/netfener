import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaff } from "@/server/auth/context";
import { lessonForPrescription, prescriptionOptions, studentPlanState, TEACHER_PLANS_HREF } from "@/server/services/coaching/prescriptions.service";
import { givePrescriptionAction } from "@/app/actions/prescriptions";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Plan ver", "Give a plan") };
}

/** Teacher: pick Netfener content for one student after a lesson. */
export default async function GivePlanPage({ params, searchParams }: { params: Promise<{ sessionId: string; studentId: string }>; searchParams: Promise<{ error?: string }> }) {
  const user = await requireStaff();
  const [{ sessionId, studentId }, { error }, locale] = await Promise.all([params, searchParams, getLocale()]);
  const lesson = await lessonForPrescription(user, sessionId, studentId);
  if (!lesson) notFound();
  const [options, state] = await Promise.all([prescriptionOptions(studentId), studentPlanState(studentId)]);
  const L = (tr: string, en: string) => t(locale, tr, en);
  return (
    <div>
      <Link href={TEACHER_PLANS_HREF} className="text-sm font-semibold text-[color:var(--accent-strong)]">← {L("Öğrenci planları", "Student plans")}</Link>
      <h1 className="page-title mt-4">{L(`${lesson.student.name} için plan`, `Plan for ${lesson.student.name}`)}</h1>
      <p className="page-copy">
        {lesson.session.title} · {options.subject ? L(`Seçtiği sınav: ${options.subject}`, `Chosen exam: ${options.subject}`) : L("Öğrenci henüz sınav seçmedi; genel içerikler gösteriliyor.", "The student hasn't chosen an exam yet; general content is shown.")}
      </p>
      {state.active ? (
        <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">
          {L(`Öğrenci şu an ${state.active.teacher} tarafından verilen bir plan üzerinde çalışıyor (${state.active.done}/${state.active.total} görev tamam). Yeni plan, o plan tamamlanınca başlar.`, `The student is working on a plan from ${state.active.teacher} (${state.active.done}/${state.active.total} tasks done). A new plan starts once that one is completed.`)}
          {state.queued ? L(` Sırada ${state.queued} plan daha var.`, ` ${state.queued} more plan(s) are waiting.`) : ""}
        </p>
      ) : null}
      {error ? <p className="mt-4 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-800" role="alert">{error === "NO_ITEMS" ? L("En az bir içerik seçin.", "Pick at least one item.") : L("Bu öğrenciye bu ders için plan veremezsiniz.", "You can't give this student a plan for this lesson.")}</p> : null}
      <form action={givePrescriptionAction} className="mt-8 space-y-6">
        <input type="hidden" name="sessionId" value={sessionId} />
        <input type="hidden" name="studentId" value={studentId} />
        {options.groups.map((group) => (
          <fieldset key={group.label} className="rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] p-5">
            <legend className="px-1 text-sm font-black uppercase tracking-wide text-[color:var(--muted)]">{group.label}</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {group.items.map((item) => (
                <label key={item.key} className="flex cursor-pointer items-start gap-3 rounded-xl p-2 hover:bg-[color:var(--canvas)]">
                  <input type="checkbox" name="item" value={item.key} className="mt-1 size-4" />
                  <span>
                    <span className="block text-sm font-semibold">{item.title}</span>
                    <span className="block text-xs text-[color:var(--muted)]">{item.minutes} {L("dk", "min")}{item.detail ? ` · ${item.detail}` : ""}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <label className="block">
          <span className="text-sm font-bold">{L("Öğrenciye not (isteğe bağlı)", "Note to the student (optional)")}</span>
          <textarea name="note" maxLength={1000} rows={3} className="auth-input mt-2 w-full" placeholder={L("Örn. Bugünkü derste zor gelen konuları tekrar et.", "e.g. Review the topics you found hard in today's lesson.")} />
        </label>
        <button type="submit" className="primary-button">{L("Planı gönder", "Send the plan")}</button>
      </form>
    </div>
  );
}
