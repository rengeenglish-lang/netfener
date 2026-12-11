import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthContext } from "@/server/auth/context";
import { getActiveGoal } from "@/server/services/diagnostic-goals.service";
import { db } from "@/server/db";
import { hasLiveDiagnostic } from "@/lib/diagnostics/exam-family";
import { startFullDiagnosticAction } from "@/app/actions/diagnostic-attempt";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Seviye Tespit Sınavı", "Placement Test") };
}

export default async function StartDiagnosticPage() {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  const goal = await getActiveGoal(user.id);
  if (!goal) redirect("/seviye-tespit/hedef");

  const live = hasLiveDiagnostic(goal.examType.code);
  const inProgress = live
    ? await db.diagnosticAttempt.findFirst({ where: { userId: user.id, goalId: goal.id, kind: "FULL_DIAGNOSTIC", status: "IN_PROGRESS" } })
    : null;

  return (
    <main className="mx-auto w-full max-w-xl px-4 py-14 text-center sm:px-6">
      <p className="eyebrow">Hedefin Belli</p>
      <h1 className="page-title">{L("Şimdi başlangıç noktanı bulalım.", "Now let's find your starting point.")}</h1>

      {live ? (
        <>
          <p className="page-copy mt-4">
            {L("Sana doğru çalışma planını oluşturabilmemiz için seviye tespit sınavını tamamla. Bu sınav gerçek bir puan vermez; eksiklerini bulmak için tasarlanmıştır.", "Finish the placement test so we can build the right study plan for you. It doesn't give a real score; it's designed to find your gaps.")}
          </p>
          <form action={startFullDiagnosticAction} className="mt-8">
            <button type="submit" className="primary-button mx-auto">
              {inProgress ? L("Kaldığın Yerden Devam Et", "Continue where you left off") : L("Seviye Tespit Sınavını Başlat", "Start the placement test")}
            </button>
          </form>
        </>
      ) : (
        <>
          <p className="page-copy mt-4">
            {L(`${goal.examType.name} için seviye tespit sınavımız yakında yayında olacak. Bu sırada konu anlatımlarımızla çalışmaya başlayabilirsin.`, `Our ${goal.examType.name} placement test is coming soon. Meanwhile you can start studying with our topic lessons.`)}
          </p>
          <Link href="/konu-anlatim" className="primary-button mx-auto mt-8 inline-flex">
            {L("Konu Anlatımlarına Git", "Go to topic lessons")}
          </Link>
        </>
      )}
    </main>
  );
}
