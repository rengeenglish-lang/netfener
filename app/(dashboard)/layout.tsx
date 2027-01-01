import { stopViewAsAction } from "@/app/actions/view-as";
import { DashboardHelp } from "@/components/dashboard/DashboardHelp";
import { WHATSAPP_NUMBER, whatsappLink } from "@/lib/social";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { getAuthContext } from "@/server/auth/context";
import { DashboardShell } from "@/components/admin/AdminShell";
import { getActiveGoal } from "@/server/services/diagnostic-goals.service";
import { examFamilyForCode } from "@/lib/diagnostics/exam-family";
import { myTools } from "@/server/services/added-tools.service";
import { myShelf } from "@/server/services/ebook-library.service";
import { DEFAULT_TOOLS } from "@/lib/addable-tools";
import { syncBillingNotices } from "@/server/services/billing.service";
import { db } from "@/server/db";
import { refreshAndNotify } from "@/server/services/coaching/coaching.service";
import { syncEngagement } from "@/server/services/engagement.service";
import { VerifyEmailBanner } from "@/components/auth/VerifyEmailBanner";
import { emailConfigured } from "@/server/email/send";
import { countUnreadNotifications } from "@/server/services/notifications.service";
import { hasChosenExam } from "@/server/services/exam-interests.service";
import { requestPath } from "@/server/auth/request-path";
import { isKidsOnlyAccount, kidsMayOpen } from "@/server/services/kids-account.service";
import { KIDS_HOME } from "@/lib/kids";
import { ChooseExamsBanner } from "@/components/exam-interests/ChooseExamsBanner";
import type { StudentSidebarInfo } from "@/components/dashboard/StudentSidebar";
import { ActiveExamBar } from "@/components/exams/subsite/ActiveExamBar";
import { UpgradeButton } from "@/components/plans/UpgradeButton";
import { apStanding } from "@/server/services/ap.service";
import { AP_HOME } from "@/lib/ap";
import { needsEmailVerification } from "@/lib/ap-roster";
import { VerifyRequired } from "@/components/auth/VerifyRequired";
import { HideOnAp } from "@/components/ap/HideOnAp";
import { OutsideExamScreen } from "@/components/exam/OutsideExamScreen";
import { t } from "@/lib/i18n";
import { getChosenLocaleForPage, getLocale } from "@/lib/i18n-server";

/** Name, the one "next step", and the three first-visit steps shown in the student sidebar. */
async function buildStudentInfo(user: { id: string; name: string | null }, examChosen: boolean): Promise<StudentSidebarInfo> {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [level, plan, tools, shelf] = await Promise.all([
    db.diagnosticAttempt.findFirst({ where: { userId: user.id, kind: "FULL_DIAGNOSTIC", status: "COMPLETED" }, select: { id: true } }).catch(() => null),
    db.coachingProfile.findUnique({ where: { userId: user.id }, select: { id: true } }).catch(() => null),
    myTools(user.id).catch(() => ({ tools: DEFAULT_TOOLS, added: false })),
    myShelf(user.id).catch(() => []),
  ]);
  const steps = [
    { label: L("Sınavını seç", "Choose your exam"), href: "/dashboard/sinavlarim", done: examChosen },
    { label: L("Seviyeni öğren (10 dk)", "Find your level (10 min)"), href: "/seviye-tespit", done: Boolean(level) },
    { label: L("Çalışma planını kur", "Set up your study plan"), href: "/dashboard/kocluk", done: Boolean(plan) },
  ];
  const next = steps.find((s) => !s.done);
  return {
    firstName: user.name?.trim().split(/\s+/)[0] ?? null,
    today: next ? { eyebrow: L("Bugün için", "For today"), label: next.label, href: next.href } : { eyebrow: L("Bugün için", "For today"), label: L("Soru çözmeye devam et", "Keep practising"), href: "/dashboard/soru-coz" },
    steps,
    tools: tools.tools,
    books: shelf.map((b) => ({ slug: b.slug, title: b.title, cover: b.cover, canRead: b.canRead })),
  };
}

/** AP-only students (AP subjects added, no Netfener plan yet) see AP and nothing else. */
const AP_ONLY_INFO = (name: string | null, en: boolean): StudentSidebarInfo => ({
  firstName: name?.trim().split(/\s+/)[0] ?? null,
  today: { eyebrow: "AP", label: en ? "Go to my AP mocks" : "AP denemelerime git", href: AP_HOME },
  steps: [],
  apOnly: true,
});

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthContext();
  if (!user) redirect("/sign-in");
  // Kids accounts (only Cambridge English) live in Çocuk Alanı, never in the main dashboard.
  if (user.role === "STUDENT" && !kidsMayOpen(await requestPath()) && (await isKidsOnlyAccount(user))) redirect(KIDS_HOME);
  // Accounts a teacher created open nothing until the email is verified (exam and result notices go to it).
  if (needsEmailVerification(user)) {
    const creator = await db.user.findUnique({ where: { id: user.id }, select: { createdByTeacher: { select: { name: true } } } });
    return <VerifyRequired email={user.email} teacherName={creator?.createdByTeacher?.name} />;
  }
  // Lazily sends any due "ödeme zamanı geldi" notice before the page renders, so it is already in
  // the student's notifications (the daily cron covers students who don't log in).
  const [goal] = await Promise.all([getActiveGoal(user.id), syncBillingNotices(user.id).catch(() => 0)]);
  const unreadCount = await countUnreadNotifications(user.id).catch(() => 0);
  const standing = user.role === "STUDENT" ? await apStanding(user).catch(() => null) : null;
  const apOnly = standing?.apOnly === true;
  const examChosen = user.role === "STUDENT" ? await hasChosenExam(user).catch(() => true) : true;
  const studentInfo = user.role === "STUDENT" ? (apOnly ? AP_ONLY_INFO(user.name, (await getLocale()) === "en") : { ...(await buildStudentInfo(user, examChosen)), hasAp: Boolean(standing?.hasAp) }) : undefined;
  const examFamily = goal ? examFamilyForCode(goal.examType.code) : null;
  // Coaching follow-ups run after the response is sent, so they never slow a page down. The
  // daily cron covers students who don't visit; the delivery log's unique key stops duplicates.
  // The account keeps the language of the TR/EN switch, for emails and notifications.
  const siteLocale = await getChosenLocaleForPage();
  if (siteLocale && user.locale !== siteLocale) after(() => db.user.update({ where: { id: user.id }, data: { locale: siteLocale } }).then(() => undefined, () => undefined));
  after(async () => {
    const coaching = await db.coachingProfile.findUnique({ where: { userId: user.id }, select: { enabled: true } });
    if (coaching?.enabled) await refreshAndNotify(user).catch((e) => console.error("coaching follow-ups failed", e));
    // New badges are announced as soon as they are earned, not only when Başarılar is opened.
    if (user.role === "STUDENT") await syncEngagement(user.id).catch((e) => console.error("badge sync failed", e));
  });

  // One rule for "has chosen an exam" (picked, a goal, or AP added). The dashboard home asks in its own
  // welcome box, so the banner shows on the other pages only.
  const needsExams = user.role === "STUDENT" && !examChosen && (await requestPath()) !== "/dashboard";
  const showVerify = user.role === "STUDENT" && !user.emailVerifiedAt && emailConfigured();
  const freeBookAccess = user.role === "STUDENT" && Boolean(await db.userEbookSelection.findFirst({ where: { userId: user.id }, select: { userId: true } }));
  return (
    <DashboardShell role={user.role} examFamily={examFamily} unreadCount={unreadCount} studentInfo={studentInfo}>
      {user.viewingAs ? (
        <div role="status" className="-mx-4 -mt-4 mb-5 flex flex-wrap items-center justify-between gap-3 bg-amber-300 px-4 py-2.5 text-sm font-bold text-slate-900 sm:-mx-6 sm:-mt-6 lg:-mx-8 lg:-mt-8">
          <span>{(await getLocale()) === "en" ? `You are viewing ${user.name}’s panel as they see it. View only: nothing is saved in their name.` : `${user.name} adlı öğretmenin panelini onun gördüğü gibi görüntülüyorsunuz. Yalnızca görüntüleme: onun adına hiçbir şey kaydedilmez.`}</span>
          <form action={stopViewAsAction}><button type="submit" className="rounded-full bg-slate-900 px-4 py-1.5 text-xs font-black text-white">{(await getLocale()) === "en" ? "Stop viewing" : "Görüntülemeyi bitir"}</button></form>
        </div>
      ) : null}
      <OutsideExamScreen>
        {user.role === "STUDENT" && goal ? <HideOnAp><ActiveExamBar examTypeId={goal.examTypeId} wrapperClassName="-mx-4 -mt-4 mb-6 sm:-mx-6 sm:-mt-6 lg:-mx-8 lg:-mt-8" /></HideOnAp> : null}
        {user.role === "STUDENT" && !apOnly ? <HideOnAp><div className="mb-4 flex justify-end"><UpgradeButton user={user} /></div></HideOnAp> : null}
        {showVerify ? <VerifyEmailBanner email={user.email} /> : null}
        {needsExams ? <HideOnAp><ChooseExamsBanner /></HideOnAp> : null}
      </OutsideExamScreen>
      {children}
      <OutsideExamScreen>
        {user.role === "STUDENT" ? <HideOnAp><DashboardHelp userKey={user.id} whatsappUrl={whatsappLink(WHATSAPP_NUMBER, "Öğrenci paneli")} freeAccess={freeBookAccess} /></HideOnAp> : null}
      </OutsideExamScreen>
    </DashboardShell>
  );
}
