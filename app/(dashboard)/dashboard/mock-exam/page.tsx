import type { Metadata } from "next";
import Link from "next/link";
import { Clock, ListChecks } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { getActiveGoal } from "@/server/services/diagnostic-goals.service";
import { hasLiveDiagnostic, examFamilyForCode } from "@/lib/diagnostics/exam-family";
import { attemptConfigForExam } from "@/lib/diagnostics/attempt-config";
import { getMockExamSetsOverview } from "@/server/services/diagnostic-attempts.service";
import { startMockExamAction } from "@/app/actions/diagnostic-attempt";
import { PlanCards } from "@/components/plans/PlanCards";
import { getPlanAccess, listPlanProducts, remainingMockExamStarts } from "@/server/services/plans.service";
import { BASLANGIC_MOCK_EXAM_LIMIT, PLAN_NAMES, PLAN_NAMES_EN } from "@/lib/plans";
import { favoriteProductIds } from "@/server/services/favorites.service";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "Deneme Sınavı", "Mock Exam") };
}

export default async function MockExamPage({ searchParams }: { searchParams: Promise<{ limit?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  const { limit } = await searchParams;
  const [access, planProducts, goal, favoriteIds] = await Promise.all([getPlanAccess(user), listPlanProducts(), getActiveGoal(user.id), favoriteProductIds(user.id)]);
  const remaining = access.can("MOCK_EXAMS") ? await remainingMockExamStarts(user.id, access) : 0;

  const plans = (
    <section id="planlar" className="scroll-mt-24">
      <p className="eyebrow">{L("Deneme Sınavı Planları", "Mock Exam Plans")}</p>
      <h1 className="page-title">{access.plan ? (locale === "en" ? `Your ${PLAN_NAMES_EN[access.plan.tier]} plan is active` : `${PLAN_NAMES[access.plan.tier]} planın aktif`) : L("Denemelere başlamak için planını seç", "Choose a plan to start the mocks")}</h1>
      <p className="page-copy mt-2">
        {access.plan
          ? remaining === null
            ? L("Tüm deneme sınavlarına sınırsız erişimin var. Dilediğin zaman planını yükseltebilir veya süreni uzatabilirsin.", "You have unlimited access to every mock exam. You can upgrade or extend your plan any time.")
            : L(`Başlangıç planınla ${BASLANGIC_MOCK_EXAM_LIMIT} denemeden ${remaining} tanesi kaldı. Sınırsız deneme için Pro veya Premium plana geçebilirsin.`, `With your Starter plan, ${remaining} of ${BASLANGIC_MOCK_EXAM_LIMIT} mocks are left. Move to Pro or Premium for unlimited mocks.`)
          : access.isStaff
            ? L("Eğitmen hesabıyla tüm denemelere erişimin var.", "With a teacher account you can open every mock.")
            : L("Planlar tek seferlik ödemedir; otomatik yenilenmez. Satın alma sonrası 14 gün içinde iade talep edebilirsin.", "Plans are a one-off payment and don't renew automatically. You can request a refund within 14 days of purchase.")}
      </p>
      {limit ? (
        <p role="alert" className="mt-4 rounded-xl bg-amber-50 p-4 text-sm font-semibold text-amber-800">
          {L(`Başlangıç planındaki ${BASLANGIC_MOCK_EXAM_LIMIT} deneme hakkının tamamını kullandın. Devam etmek için planını yükselt.`, `You have used all ${BASLANGIC_MOCK_EXAM_LIMIT} mocks in your Starter plan. Upgrade your plan to continue.`)}
        </p>
      ) : null}
      <div className="mt-6">
        <PlanCards products={planProducts} currentTier={access.plan?.tier ?? null} currentExpiresAt={access.plan?.expiresAt} favoriteIds={favoriteIds} />
      </div>
    </section>
  );

  if (!access.can("MOCK_EXAMS")) {
    return <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">{plans}</main>;
  }

  if (!goal) {
    return (
      <main className="mx-auto w-full max-w-6xl space-y-10 px-4 py-10 sm:px-6">
        <div className="dashboard-panel text-center">
          <p className="page-copy">{L("Deneme sınavına girebilmek için önce hazırlandığın sınavı ve hedefini belirlemelisin.", "To take a mock exam, first set the exam you're preparing for and your goal.")}</p>
          <Link href="/seviye-tespit/hedef" className="primary-button mx-auto mt-6 inline-flex">{L("Hedef Belirle", "Set a goal")}</Link>
        </div>
        {plans}
      </main>
    );
  }

  const live = hasLiveDiagnostic(goal.examType.code);
  if (!live) {
    return (
      <main className="mx-auto w-full max-w-2xl px-4 py-14 text-center sm:px-6">
        <p className="eyebrow">{goal.examType.name}</p>
        <h1 className="page-title">{L("Deneme sınavı yakında", "Mock exam coming soon")}</h1>
        <p className="page-copy mt-4">{L(`${goal.examType.name} için deneme sınavımız yakında yayında olacak.`, `Our ${goal.examType.name} mock exam is coming soon.`)}</p>
      </main>
    );
  }

  // YDS has its own A–E online denemeler (80 questions, server-timed); they replace the old 4-option sets here.
  if (goal.examType.code === "YDS") {
    return (
      <main className="mx-auto w-full max-w-6xl space-y-12 px-4 py-10 sm:px-6">
        {plans}
        <section className="dashboard-panel mx-auto flex max-w-3xl flex-col items-start gap-4">
          <p className="eyebrow">{goal.examType.name}</p>
          <h2 className="section-title">{L("Online YDS Denemeleri", "Online YDS Mocks")}</h2>
          <p className="page-copy">
            {L("Gerçek YDS formatında 80 soru, A–E şıklı, 180 dakika. İstersen klasik görünümde, istersen ÖSYM cevap kâğıdıyla çöz; bitirdiğin anda puanın ve çözümler açılır.", "80 questions in the real YDS format, options A–E, 180 minutes. Solve it in the classic view or with the ÖSYM answer sheet; your score and solutions open as soon as you finish.")}
          </p>
          <Link href="/dashboard/yds-denemeleri" className="primary-button">{L("Denemelere git", "Go to the mocks")}</Link>
        </section>
      </main>
    );
  }

  const config = attemptConfigForExam(goal.examType.code);
  const isAcademicSkills = examFamilyForCode(goal.examType.code) === "ACADEMIC_SKILLS";
  const sets = await getMockExamSetsOverview(user.id, goal.examTypeId, examFamilyForCode(goal.examType.code));

  if (sets.length === 0) {
    return (
      <main className="mx-auto w-full max-w-2xl px-4 py-14 text-center sm:px-6">
        <p className="eyebrow">{goal.examType.name}</p>
        <h1 className="page-title">{L("Deneme sınavı yakında", "Mock exam coming soon")}</h1>
        <p className="page-copy mt-4">{L(`${goal.examType.name} için deneme sınavlarımız yakında yayında olacak.`, `Our ${goal.examType.name} mock exams are coming soon.`)}</p>
      </main>
    );
  }

  const outOfStarts = remaining !== null && remaining <= 0;
  return (
    <main className="mx-auto w-full max-w-6xl space-y-12 px-4 py-10 sm:px-6">
    {plans}
    <section className="mx-auto max-w-3xl">
      <p className="eyebrow">{goal.examType.name}</p>
      <h2 className="section-title">{isAcademicSkills ? L("Reading bölümü denemeleri", "Reading section mocks") : L("Gerçek sınav formatında denemeler", "Mocks in the real exam format")}</h2>
      <p className="page-copy mt-4">
        {isAcademicSkills
          ? L(`Her deneme, gerçek ${goal.examType.name} Reading (Okuma) bölümüyle aynı soru sayısı ve sürede uygulanır. Listening, Writing ve Speaking bölümleri bu denemelere dahil değildir.`, `Each mock has the same number of questions and time as the real ${goal.examType.name} Reading section. Listening, Writing and Speaking are not included.`)
          : L(`Her deneme, gerçek ${goal.examType.name} sınavıyla aynı soru sayısı ve süreyle uygulanır.`, `Each mock has the same number of questions and time as the real ${goal.examType.name} exam.`)}{" "}
        {L("Her deneme kendi içinde sabit bir soru setidir — istediğin kadar tekrar çözebilirsin.", "Each mock is a fixed question set — you can retake it as often as you like.")}
      </p>

      <div className="mt-6 flex justify-center gap-8">
        <div className="flex flex-col items-center gap-2">
          <span className="grid size-11 place-items-center rounded-2xl bg-[color:var(--brand-soft)] text-[color:var(--accent-strong)]">
            <ListChecks size={20} aria-hidden="true" />
          </span>
          <span className="text-sm font-bold text-[color:var(--foreground)]">{config.mockExamQuestionCount} Soru</span>
        </div>
        <div className="flex flex-col items-center gap-2">
          <span className="grid size-11 place-items-center rounded-2xl bg-[color:var(--brand-soft)] text-[color:var(--accent-strong)]">
            <Clock size={20} aria-hidden="true" />
          </span>
          <span className="text-sm font-bold text-[color:var(--foreground)]">{config.mockExamTimeLimitMinutes} Dakika</span>
        </div>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {sets.map((s) => {
          const isInProgress = Boolean(s.inProgressAttemptId);
          const isCompleted = s.completedCount > 0 && !isInProgress;
          return (
            <div key={s.setNumber} className="dashboard-panel flex items-center justify-between gap-3">
              <div>
                <p className="font-bold text-[color:var(--foreground)]">{L("Deneme", "Mock")} {s.setNumber}</p>
                <p className="mt-1 text-xs font-semibold text-[color:var(--muted)]">
                  {isInProgress
                    ? "Devam ediyor"
                    : isCompleted
                      ? `${L("Tamamlandı", "Completed")}${s.completedCount > 1 ? L(` · ${s.completedCount} kez çözüldü`, ` · taken ${s.completedCount} times`) : ""}`
                      : L("Başlanmadı", "Not started")}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {isCompleted && s.lastCompletedAttemptId ? (
                  <Link href={`/dashboard/sonuc/${s.lastCompletedAttemptId}`} className="ghost-button text-xs">{L("Sonuç", "Result")}</Link>
                ) : null}
                <form action={startMockExamAction.bind(null, s.setNumber)}>
                  <button type="submit" disabled={outOfStarts && !isInProgress} className={isCompleted ? "secondary-button text-xs" : "primary-button text-xs"}>
                    {isInProgress ? L("Devam Et", "Continue") : isCompleted ? L("Tekrar Çöz", "Retake") : L("Başlat", "Start")}
                  </button>
                </form>
              </div>
            </div>
          );
        })}
      </div>
    </section>
    </main>
  );
}
