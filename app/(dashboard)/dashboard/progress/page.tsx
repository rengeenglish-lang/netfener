import Link from "next/link";
import type { Metadata } from "next";
import { BookOpen, CalendarDays, CheckCircle2, ClipboardCheck, FileCheck2, LayoutDashboard, ListChecks, Package, Target, Timer } from "lucide-react";
import { getAuthContext } from "@/server/auth/context";
import { db } from "@/server/db";
import { getActiveGoal } from "@/server/services/diagnostic-goals.service";
import { getRoadmap, getTodayItem } from "@/server/services/study-roadmap.service";
import { getAttemptHistory, getLevelTestHistory, getSkillBreakdown } from "@/server/services/diagnostic-results.service";
import { ProgressDonut } from "@/components/progress/ProgressDonut";
import { ReportView, type ReportData, type WeekPoint } from "@/components/progress/ReportView";
import { weekStartKey } from "@/lib/engagement";
import { PRACTICE_SECTIONS } from "@/lib/practice-sections";
import { getPurchasedMaterials } from "@/server/services/learning.service";
import { getPlanAccess } from "@/server/services/plans.service";
import { listVisits } from "@/server/services/visits.service";
import { SeverityBadge } from "@/components/diagnostics/SeverityBadge";
import { konuAnlatimHref } from "@/lib/konu-links";
import { PLAN_NAMES, PLAN_NAMES_EN } from "@/lib/plans";
import { getStudyGoalFailureReports } from "@/server/services/study-goals.service";
import { PERIOD_LABEL, PERIOD_LABEL_EN } from "@/lib/study-goal-periods";
import { intlLocale, t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: t(locale, "İlerleme Raporu", "Progress Report") };
}

const SECTIONS = [
  { key: "genel", label: "Genel İlerleme", labelEn: "Overall progress", icon: LayoutDashboard },
  { key: "konular", label: "Tamamlanan Konular", labelEn: "Completed topics", icon: CheckCircle2 },
  { key: "okunan", label: "Okunan Konu Anlatımları", labelEn: "Topic lessons read", icon: BookOpen },
  { key: "odevler", label: "Tamamlanan Ödevler", labelEn: "Completed assignments", icon: FileCheck2 },
  { key: "seviye", label: "Çözülen Seviye Tespit Sınavları", labelEn: "Placement tests taken", icon: ClipboardCheck },
  { key: "denemeler", label: "Çözülen Denemeler", labelEn: "Mocks taken", icon: Timer },
  { key: "pratik", label: "Çözülen Pratik Sorular", labelEn: "Practice questions solved", icon: ListChecks },
  { key: "materyaller", label: "Alınan Ek Materyaller", labelEn: "Extra materials", icon: Package },
  { key: "ziyaret", label: "Site Ziyaret Sıklığı", labelEn: "Site visits", icon: CalendarDays },
  { key: "hedefler", label: "Kaçırılan Hedefler", labelEn: "Missed goals", icon: Target },
] as const;
type SectionKey = (typeof SECTIONS)[number]["key"];

/** Sidebar groups, in the order a student reads their report. */
const SECTION_GROUPS: { label: string | null; labelEn?: string; keys: SectionKey[] }[] = [
  { label: null, keys: ["genel"] },
  { label: "Öğrendiklerim", labelEn: "What I learned", keys: ["konular", "okunan", "odevler"] },
  { label: "Sınavlar ve sorular", labelEn: "Tests and questions", keys: ["seviye", "denemeler", "pratik"] },
  { label: "Düzen ve hedefler", labelEn: "Routine and goals", keys: ["ziyaret", "hedefler", "materyaller"] },
];
const sectionOf = (key: SectionKey) => SECTIONS.find((s) => s.key === key)!;

const dateTR = (d: Date | null | undefined, locale: "tr" | "en" = "tr") => (d ? d.toLocaleDateString(locale === "en" ? "en-GB" : "tr-TR", { timeZone: "Europe/Istanbul" }) : "—");

function Empty({ children }: { children: React.ReactNode }) {
  return <p className="mt-4 text-sm text-[color:var(--muted)]">{children}</p>;
}

export default async function ProgressReportPage({ searchParams }: { searchParams: Promise<{ bolum?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const user = await getAuthContext();
  if (!user) return null;
  const { bolum } = await searchParams;
  const active: SectionKey = SECTIONS.some((s) => s.key === bolum) ? (bolum as SectionKey) : "genel";

  const [goal, history, levelTests, lessonProgress, submissions, materials, access, failedGoals] = await Promise.all([
    getActiveGoal(user.id),
    getAttemptHistory(user.id),
    getLevelTestHistory(user.id),
    db.topicLessonProgress.findMany({
      where: { userId: user.id, completedAt: { not: null } },
      include: { topicLesson: { include: { topic: { include: { examType: true, lessons: { select: { id: true } } } } } } },
      orderBy: { completedAt: "desc" },
    }),
    db.practiceSubmission.findMany({
      where: { enrollment: { userId: user.id } },
      include: { enrollment: { include: { course: { include: { product: { select: { title: true } } } } } } },
      orderBy: { submittedAt: "desc" },
    }),
    getPurchasedMaterials(user.id),
    getPlanAccess(user),
    getStudyGoalFailureReports(user.id),
  ]);

  const mocks = history.filter((a) => a.kind === "MOCK_EXAM");
  const practice = history.filter((a) => a.kind === "PRACTICE" || a.kind === "MASTERY_CHECK");
  const reviewedSubmissions = submissions.filter((s) => s.status === "REVIEWED");

  // A Konu Anlatımı topic counts as completed once every one of its lessons is marked done.
  const doneLessonIds = new Set(lessonProgress.map((p) => p.topicLessonId));
  const topicMap = new Map<string, { name: string; examName: string; examSlug: string; slug: string; completedAt: Date | null; total: number; done: number }>();
  for (const p of lessonProgress) {
    const t = p.topicLesson.topic;
    const entry = topicMap.get(t.id) ?? { name: t.name, examName: t.examType.name, examSlug: t.examType.slug, slug: t.slug, completedAt: p.completedAt, total: t.lessons.length, done: t.lessons.filter((l) => doneLessonIds.has(l.id)).length };
    topicMap.set(t.id, entry);
  }
  const completedKonu = [...topicMap.values()].filter((t) => t.total > 0 && t.done === t.total);
  const roadmap = goal ? await getRoadmap(user.id, goal.id) : [];
  const completedRoadmap = roadmap.filter((r) => r.status === "COMPLETED");

  const includedBooks = access.can("FREE_MATERIALS")
    ? await db.product.findMany({ where: { category: "BOOK", isPublished: true, book: { digitalFileUrl: { not: null } } }, include: { examType: true, book: true } })
    : [];

  const counts: Record<SectionKey, number | null> = {
    genel: null,
    konular: completedKonu.length + completedRoadmap.length,
    odevler: reviewedSubmissions.length,
    seviye: levelTests.length,
    denemeler: mocks.length,
    pratik: practice.length,
    okunan: lessonProgress.length,
    materyaller: materials.length + includedBooks.length,
    ziyaret: null,
    hedefler: failedGoals.length,
  };

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <p className="eyebrow">{goal?.examType.name ?? L("Tüm çalışmaların", "All your work")}</p>
      <h1 className="page-title">{L("İlerleme Raporu", "Progress Report")}</h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_272px]">
        {/* Phones and tablets: one swipeable row of sections above the report. */}
        <nav aria-label={L("Rapor bölümleri", "Report sections")} className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden">
          {SECTIONS.map((s) => (
            <Link
              key={s.key}
              href={`/dashboard/progress?bolum=${s.key}`}
              aria-current={s.key === active ? "page" : undefined}
              className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-bold transition ${
                s.key === active ? "border-[color:var(--brand)] bg-[color:var(--brand)] text-white" : "border-[color:var(--border-strong)] bg-[color:var(--surface)] text-slate-600 hover:border-[color:var(--brand)]"
              }`}
            >
              {locale === "en" ? s.labelEn : s.label}
              {counts[s.key] !== null ? <span className="ml-1.5 opacity-75">({counts[s.key]})</span> : null}
            </Link>
          ))}
        </nav>

      <section className="dashboard-panel min-w-0" aria-labelledby="report-section">
        <h2 id="report-section" className="section-title !text-lg">{locale === "en" ? SECTIONS.find((s) => s.key === active)!.labelEn : SECTIONS.find((s) => s.key === active)!.label}</h2>
        {active === "genel" ? <GeneralSection userId={user.id} goal={goal} roadmap={roadmap} planLabel={access.plan ? (locale === "en" ? `${PLAN_NAMES_EN[access.plan.tier]} · until ${dateTR(access.plan.expiresAt, locale)}` : `${PLAN_NAMES[access.plan.tier]} · ${dateTR(access.plan.expiresAt, locale)} tarihine kadar`) : L("Aktif plan yok", "No active plan")} counts={counts} /> : null}

        {active === "konular" ? (
          completedKonu.length + completedRoadmap.length ? (
            <ul className="mt-4 divide-y divide-[color:var(--border)]">
              {completedKonu.map((t) => (
                <li key={`${t.examSlug}-${t.slug}`} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                  <span><strong>{t.name}</strong> <span className="text-[color:var(--muted)]">· {t.examName} {L("konu anlatımı", "topic lesson")}</span></span>
                  <Link href={konuAnlatimHref(t.examSlug, t.slug)} className="ghost-button text-xs">Tekrar et</Link>
                </li>
              ))}
              {completedRoadmap.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                  <span><strong>{r.topic.name}</strong> <span className="text-[color:var(--muted)]">· {L("hazırlık planı konusu", "study plan topic")}</span></span>
                  <span className="text-xs text-[color:var(--muted)]">{dateTR(r.completedAt, locale)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>{L("Henüz tamamladığın bir konu yok. Bir konunun tüm derslerini bitirdiğinde veya hazırlık planındaki bir konunun kontrol testini geçtiğinde burada görünür.", "No completed topics yet. A topic appears here when you finish all its lessons or pass its check test in your study plan.")}</Empty>
          )
        ) : null}

        {active === "odevler" ? (
          submissions.length ? (
            <ul className="mt-4 divide-y divide-[color:var(--border)]">
              {submissions.map((s) => (
                <li key={s.id} className="py-3 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong>{s.title}</strong>
                    <span className={`rounded-full px-3 py-1 text-xs font-black ${s.status === "REVIEWED" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-800"}`}>
                      {s.status === "REVIEWED" ? `${L("Değerlendirildi", "Marked")}${s.score !== null ? ` · ${String(s.score)} ${L("puan", "points")}` : ""}` : L("Değerlendirme bekliyor", "Awaiting marking")}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[color:var(--muted)]">{s.enrollment.course.product.title} · {L("Teslim", "Submitted")}: {dateTR(s.submittedAt, locale)}{s.reviewedAt ? ` · ${L("Değerlendirme", "Marked")}: ${dateTR(s.reviewedAt, locale)}` : ""}</p>
                  {s.teacherFeedback ? <p className="mt-2 rounded-xl bg-[color:var(--brand-soft)] p-3">{s.teacherFeedback}</p> : null}
                </li>
              ))}
            </ul>
          ) : (
            <Empty>{L("Henüz teslim ettiğin bir ödev yok. Ödevler, kayıtlı olduğun kursların sayfalarından teslim edilir.", "You haven't handed in any assignments yet. Assignments are submitted from the pages of the courses you're enrolled in.")}</Empty>
          )
        ) : null}

        {active === "seviye" ? (
          levelTests.length ? (
            <ul className="mt-4 divide-y divide-[color:var(--border)]">
              {levelTests.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                  <span><strong>{a.examName}</strong> <span className="text-[color:var(--muted)]">· {dateTR(a.completedAt, locale)} · {a.correct}/{a.total} {L("doğru", "correct")}</span></span>
                  <span className="flex items-center gap-3">
                    <strong className="text-[color:var(--accent-strong)]">{a.cefr ? `${a.cefr} · ` : ""}%{a.percentage}</strong>
                    <Link href={`/dashboard/sonuc/${a.id}`} className="ghost-button text-xs">{L("Görüntüle", "View")}</Link>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>{L("Henüz seviye tespit sınavı çözmedin.", "You haven't taken a placement test yet.")} <Link href="/seviye-tespit/yeni" className="font-bold underline">{L("Yeni test başlat", "Start a new test")}</Link></Empty>
          )
        ) : null}

        {active === "denemeler" || active === "pratik" ? (
          (active === "denemeler" ? mocks : practice).length ? (
            <ul className="mt-4 divide-y divide-[color:var(--border)]">
              {(active === "denemeler" ? mocks : practice).map((a) => (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                  <span>
                    <strong>
                      {a.kind === "MOCK_EXAM" ? `${L("Deneme", "Mock")} ${a.mockSetNumber ?? ""}` : a.kind === "MASTERY_CHECK" ? L("Konu Kontrolü", "Topic check") : L("Pratik", "Practice")}
                      {a.topicName ? ` · ${a.topicName}` : a.kind === "PRACTICE" ? " · Karma" : ""}
                    </strong>{" "}
                    <span className="text-[color:var(--muted)]">· {a.examName} · {dateTR(a.completedAt, locale)} · {a.correct}/{a.total} {L("doğru", "correct")}</span>
                  </span>
                  <span className="flex items-center gap-3">
                    <strong className="text-[color:var(--accent-strong)]">%{a.percentage}</strong>
                    <Link href={`/dashboard/sonuc/${a.id}`} className="ghost-button text-xs">{L("Görüntüle", "View")}</Link>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>{active === "denemeler" ? L("Henüz deneme sınavı çözmedin.", "You haven't taken a mock exam yet.") : L("Henüz pratik soru çözmedin.", "You haven't solved any practice questions yet.")}</Empty>
          )
        ) : null}

        {active === "okunan" ? (
          lessonProgress.length ? (
            <ul className="mt-4 divide-y divide-[color:var(--border)]">
              {lessonProgress.map((p) => (
                <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                  <span>
                    <strong>{p.topicLesson.title}</strong>{" "}
                    <span className="text-[color:var(--muted)]">· {p.topicLesson.topic.examType.name} · {p.topicLesson.topic.name}</span>
                  </span>
                  <span className="text-xs text-[color:var(--muted)]">{dateTR(p.completedAt, locale)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>{L("Henüz tamamlandı olarak işaretlediğin bir konu anlatımı yok.", "You haven't marked any topic lessons as completed yet.")}</Empty>
          )
        ) : null}

        {active === "materyaller" ? (
          materials.length || includedBooks.length ? (
            <ul className="mt-4 divide-y divide-[color:var(--border)]">
              {materials.map((m) => (
                <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                  <span><strong>{m.titleSnapshot}</strong> <span className="text-[color:var(--muted)]">· {L("satın alındı", "bought")} {dateTR(m.order.createdAt, locale)}</span></span>
                  {m.product.book?.digitalFileUrl ? (
                    <a href={m.product.book.digitalFileUrl} target="_blank" rel="noopener noreferrer" className="ghost-button text-xs">{L("İndir", "Download")}</a>
                  ) : (
                    <Link href={`/books/${m.product.slug}`} className="ghost-button text-xs">{L("Görüntüle", "View")}</Link>
                  )}
                </li>
              ))}
              {includedBooks.map((b) => (
                <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                  <span><strong>{b.title}</strong> <span className="text-[color:var(--muted)]">· {b.examType?.name ?? L("Genel", "General")} · {L("planına dahil e-kitap", "e-book included in your plan")}</span></span>
                  <a href={b.book!.digitalFileUrl!} target="_blank" rel="noopener noreferrer" className="ghost-button text-xs">{L("İndir", "Download")}</a>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>{L("Henüz aldığın bir ek materyal yok.", "You have no extra materials yet.")} <Link href="/kaynaklar/e-kitaplar" className="font-bold underline">{L("Kaynaklara göz at", "Browse resources")}</Link></Empty>
          )
        ) : null}

        {active === "ziyaret" ? <VisitSection userId={user.id} /> : null}

        {active === "hedefler" ? (
          <div className="mt-4">
            <p className="text-sm text-[color:var(--muted)]">
              {locale === "en" ? <>Study goals that expired and that you gave a reason for. Manage all your goals on the <Link href="/dashboard/hedeflerim" className="font-bold underline">Goal History</Link> page.</> : <>Süresi dolmuş ve sebebini belirttiğin çalışma hedefleri. Tüm hedeflerini <Link href="/dashboard/hedeflerim" className="font-bold underline">Hedef Geçmişim</Link> sayfasından yönetebilirsin.</>}
            </p>
            {failedGoals.length ? (
              <ul className="mt-4 divide-y divide-[color:var(--border)]">
                {failedGoals.map((g) => (
                  <li key={g.id} className="py-3 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <strong>{(locale === "en" ? PERIOD_LABEL_EN : PERIOD_LABEL)[g.period]} {L("hedef", "goal")}</strong>
                      <span className="text-xs text-[color:var(--muted)]">{dateTR(g.periodStart, locale)} – {dateTR(g.periodEnd, locale)}</span>
                    </div>
                    <p className="mt-1 text-[color:var(--muted)]">{g.items.map((it) => (it.kind === "TOPIC" ? it.examTopic?.name : it.kind === "PRACTICE" ? L(`${it.quantity} pratik seti`, `${it.quantity} practice sets`) : it.kind === "MOCK_EXAM" ? L(`${it.quantity} deneme`, `${it.quantity} mocks`) : it.label)).filter(Boolean).join(", ")}</p>
                    <p className="mt-2 rounded-xl bg-rose-50 p-3 text-rose-800"><strong>{L("Sebep", "Reason")}:</strong> {g.failureReason}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>{L("Henüz sebebini belirttiğin kaçırılan bir hedef yok.", "No missed goals with a reason yet.")}</Empty>
            )}
          </div>
        ) : null}
      </section>

        {/* Desktop: a right sidebar, grouped, that stays in view while the report scrolls. */}
        <aside className="hidden lg:block">
          <nav aria-label={L("Rapor bölümleri", "Report sections")} className="dashboard-panel sticky top-24 !p-3">
            {SECTION_GROUPS.map((group) => (
              <div key={group.label ?? "genel"} className={group.label ? "mt-3 border-t border-[color:var(--border)] pt-3" : ""}>
                {group.label ? <p className="px-3 pb-1.5 text-[11px] font-black uppercase tracking-wide text-[color:var(--muted)]">{locale === "en" ? group.labelEn : group.label}</p> : null}
                <ul className="space-y-0.5">
                  {group.keys.map((key) => {
                    const s = sectionOf(key);
                    const Icon = s.icon;
                    const on = key === active;
                    const n = counts[key];
                    return (
                      <li key={key}>
                        <Link
                          href={`/dashboard/progress?bolum=${key}`}
                          aria-current={on ? "page" : undefined}
                          className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-bold transition ${
                            on ? "bg-[color:var(--brand)] text-white" : "text-slate-600 hover:bg-[color:var(--brand-soft)] hover:text-[color:var(--foreground)]"
                          }`}
                        >
                          <Icon size={17} aria-hidden="true" className="shrink-0" />
                          <span className="min-w-0 flex-1 leading-5">{locale === "en" ? s.labelEn : s.label}</span>
                          {n !== null ? (
                            <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-black ${on ? "bg-white/20 text-white" : n ? "bg-[color:var(--brand-soft)] text-[color:var(--accent-strong)]" : "bg-slate-100 text-slate-500"}`}>{n}</span>
                          ) : null}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>
        </aside>
      </div>
    </main>
  );
}

async function GeneralSection({
  userId,
  goal,
  roadmap,
  planLabel,
  counts,
}: {
  userId: string;
  goal: Awaited<ReturnType<typeof getActiveGoal>>;
  roadmap: Awaited<ReturnType<typeof getRoadmap>>;
  planLabel: string;
  counts: Record<SectionKey, number | null>;
}) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const [responses, todayItem, breakdown] = await Promise.all([
    db.diagnosticResponse.findMany({ where: { attempt: { userId } }, select: { isCorrect: true, answeredAt: true } }),
    goal ? getTodayItem(userId, goal.id) : null,
    getSkillBreakdown(userId),
  ]);
  const totalAnswered = responses.length;
  const totalCorrect = responses.filter((r) => r.isCorrect === true).length;
  const overallAccuracy = totalAnswered ? Math.round((totalCorrect / totalAnswered) * 100) : 0;
  const completed = roadmap.filter((r) => r.status === "COMPLETED").length;
  const overallProgress = roadmap.length ? Math.round((completed / roadmap.length) * 100) : 0;
  const weakTopics = roadmap.filter((item) => item.status !== "COMPLETED");
  const reportData: ReportData = {
    planProgress: goal ? overallProgress : null,
    accuracy: overallAccuracy,
    answered: totalAnswered,
    activities: [
      { label: L("Okunan Konu Anlatımı", "Topic lessons read"), value: counts.okunan ?? 0 },
      { label: L("Seviye Tespit", "Placement tests"), value: counts.seviye ?? 0 },
      { label: L("Deneme", "Mocks"), value: counts.denemeler ?? 0 },
      { label: L("Pratik Seti", "Practice sets"), value: counts.pratik ?? 0 },
      { label: L("Değerlendirilen Ödev", "Assignments marked"), value: counts.odevler ?? 0 },
    ],
    weeks: weeklyAnswers(responses, locale),
  };

  return (
    <div className="mt-4 space-y-6">
      <p className="text-sm text-[color:var(--muted)]">{L("Planın", "Your plan")}: <strong className="text-[color:var(--foreground)]">{planLabel}</strong></p>
      <ProgressDonut sections={PRACTICE_SECTIONS.map((s) => ({ key: s.key, label: s.label, counts: breakdown[s.key] }))} />
      <ReportView
        data={reportData}
        numbers={
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { value: goal ? `%${overallProgress}` : "—", label: L("Hazırlık Planı İlerlemesi", "Study plan progress") },
                { value: totalAnswered, label: L("Çözülen Soru", "Questions solved") },
                { value: `%${overallAccuracy}`, label: L("Ortalama Doğruluk", "Average accuracy") },
                { value: counts.okunan ?? 0, label: L("Okunan Konu Anlatımı", "Topic lessons read") },
                { value: counts.seviye ?? 0, label: L("Seviye Tespit", "Placement tests") },
                { value: counts.denemeler ?? 0, label: L("Deneme", "Mocks") },
                { value: counts.pratik ?? 0, label: L("Pratik Seti", "Practice sets") },
                { value: counts.odevler ?? 0, label: L("Değerlendirilen Ödev", "Assignments marked") },
              ].map((stat) => (
                <div key={stat.label} className="learning-stat">
                  <div>
                    <strong>{stat.value}</strong>
                    <span>{stat.label}</span>
                  </div>
                </div>
              ))}
            </div>
        }
      />
      {!goal ? (
        <p className="text-sm">
          {locale === "en" ? <>To see your personal study plan, <Link href="/seviye-tespit/hedef" className="font-bold underline">set your goal</Link>.</> : <>Kişisel hazırlık planını görmek için <Link href="/seviye-tespit/hedef" className="font-bold underline">hedefini belirle</Link>.</>}
        </p>
      ) : null}
      {todayItem ? (
        <div className="rounded-2xl border-2 border-[color:var(--brand)] p-5">
          <p className="eyebrow">{L("Önerilen Sıradaki Adım", "Suggested next step")}</p>
          <p className="mt-1 text-xl font-extrabold">{todayItem.topic.name}</p>
          <Link href="/dashboard/plan" className="primary-button mt-4">{L("Devam Et", "Continue")}</Link>
        </div>
      ) : null}
      {weakTopics.length ? (
        <div>
          <p className="font-bold">{L("Geliştirilmesi Gereken Konular", "Topics to improve")}</p>
          <ul className="mt-2 divide-y divide-[color:var(--border)]">
            {weakTopics.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span className="text-sm font-bold">{item.topic.name}</span>
                <SeverityBadge severity={item.severityAtCreation} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

const WEEKS_SHOWN = 8;

/** Answered questions per Istanbul week (Monday start), oldest → newest, the last WEEKS_SHOWN weeks. */
function weeklyAnswers(responses: { isCorrect: boolean | null; answeredAt: Date }[], locale: "tr" | "en" = "tr"): WeekPoint[] {
  const thisWeek = weekStartKey(new Date());
  const shift = (key: string, days: number) => {
    const d = new Date(`${key}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
  };
  const starts = Array.from({ length: WEEKS_SHOWN }, (_, i) => shift(thisWeek, -7 * (WEEKS_SHOWN - 1 - i)));
  const byWeek = new Map(starts.map((k) => [k, { correct: 0, wrong: 0 }]));
  for (const r of responses) {
    if (r.isCorrect === null) continue;
    const bucket = byWeek.get(weekStartKey(r.answeredAt));
    if (!bucket) continue;
    if (r.isCorrect) bucket.correct += 1;
    else bucket.wrong += 1;
  }
  const fmt = (key: string, opts: Intl.DateTimeFormatOptions) => new Date(`${key}T12:00:00Z`).toLocaleDateString(intlLocale(locale), { timeZone: "UTC", ...opts });
  return starts.map((k, i) => ({
    day: fmt(k, { day: "numeric" }),
    month: i === 0 || k.slice(5, 7) !== starts[i - 1].slice(5, 7) ? fmt(k, { month: "short" }) : null,
    range: `${fmt(k, { day: "numeric", month: "short" })} – ${fmt(shift(k, 6), { day: "numeric", month: "short" })}`,
    ...byWeek.get(k)!,
  }));
}

async function VisitSection({ userId }: { userId: string }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const since = new Date();
  since.setUTCDate(since.getUTCDate() - 180);
  const visits = await listVisits(userId, since);
  const dayKey = (d: Date) => d.toISOString().slice(0, 10);
  const byDay = new Map(visits.map((v) => [dayKey(v.day), v.pageViews]));

  // Last 30 days, oldest → newest, in Istanbul calendar days.
  const todayKey = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date());
  const today = new Date(`${todayKey}T00:00:00Z`);
  const last30 = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(today);
    d.setUTCDate(d.getUTCDate() - (29 - i));
    return { key: dayKey(d), date: d, views: byDay.get(dayKey(d)) ?? 0 };
  });
  const activeDays30 = last30.filter((d) => d.views > 0).length;
  const max = Math.max(1, ...last30.map((d) => d.views));

  const months = new Map<string, typeof visits>();
  for (const v of visits) {
    const key = v.day.toISOString().slice(0, 7);
    months.set(key, [...(months.get(key) ?? []), v]);
  }

  return (
    <div className="mt-4 space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="learning-stat"><div><strong>{activeDays30}</strong><span>{L("Son 30 günde aktif gün", "Active days in the last 30 days")}</span></div></div>
        <div className="learning-stat"><div><strong>{visits.length}</strong><span>{L("Son 6 ayda aktif gün", "Active days in the last 6 months")}</span></div></div>
        <div className="learning-stat"><div><strong>{visits.reduce((n, v) => n + v.pageViews, 0)}</strong><span>{L("Son 6 ayda sayfa görüntüleme", "Page views in the last 6 months")}</span></div></div>
      </div>
      <div>
        <p className="text-sm font-bold">{L("Son 30 gün", "Last 30 days")}</p>
        <div className="mt-3 flex h-28 items-end gap-1" role="img" aria-label={L(`Son 30 günde ${activeDays30} gün siteyi ziyaret ettin`, `You visited the site on ${activeDays30} of the last 30 days`)}>
          {last30.map((d) => (
            <div
              key={d.key}
              title={`${d.date.toLocaleDateString(intlLocale(locale), { timeZone: "UTC", day: "numeric", month: "long" })}: ${d.views} ${L("sayfa", "pages")}`}
              className={`flex-1 rounded-t ${d.views ? "bg-[color:var(--accent)]" : "bg-slate-100"}`}
              style={{ height: `${d.views ? Math.max(12, (d.views / max) * 100) : 6}%` }}
            />
          ))}
        </div>
      </div>
      <div className="space-y-2">
        <p className="text-sm font-bold">{L("Tarihe göre ziyaretler", "Visits by date")}</p>
        {months.size === 0 ? <Empty>{L("Henüz kayıtlı ziyaret yok.", "No recorded visits yet.")}</Empty> : null}
        {[...months.entries()].map(([month, rows], i) => (
          <details key={month} open={i === 0} className="rounded-xl border border-[color:var(--border)] p-3">
            <summary className="cursor-pointer text-sm font-bold">
              {new Date(`${month}-01T00:00:00Z`).toLocaleDateString(intlLocale(locale), { timeZone: "UTC", month: "long", year: "numeric" })} · {rows.length} {L("gün", "days")}
            </summary>
            <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
              {rows.map((v) => (
                <li key={v.id} className="flex justify-between rounded-lg bg-slate-50 px-3 py-2">
                  <span>{v.day.toLocaleDateString(intlLocale(locale), { timeZone: "UTC", weekday: "short", day: "numeric", month: "long" })}</span>
                  <span className="font-bold">{v.pageViews} sayfa</span>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </div>
  );
}
