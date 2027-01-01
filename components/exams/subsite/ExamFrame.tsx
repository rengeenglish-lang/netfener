import { UpgradeButton } from "@/components/plans/UpgradeButton";
import { getAuthContext } from "@/server/auth/context";
import { db } from "@/server/db";
import { EXAM_META } from "@/lib/exam-types";
import { PLATFORM_EXAMS } from "@/lib/platform";
import { TRACK_LABELS, TRACK_LABELS_EN, YOKDIL_CODES, isYokdil } from "@/lib/exam-subsite";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { STAT_EN } from "@/lib/exam-landing";
import { hasLiveDiagnostic } from "@/lib/diagnostics/exam-family";
import { getSubsiteExam } from "@/server/services/exam-subsite.service";
import type { SubsiteExtra, SubsiteFact } from "./ExamSubsiteSidebar";
import { ExamSubsiteBar } from "./ExamSubsiteBar";
import { ExamSubsiteSidebar } from "./ExamSubsiteSidebar";

type NavExam = { slug: string; name: string; color: string };

/** Navigation data for an exam subsite (or the YÖKDİL hub), shared by every frame and bar. */
export async function loadSubsiteNav(where: { slug?: string; id?: string }) {
  if (where.slug === "yokdil") {
    const tracks = await yokdilTracks();
    return { exam: { slug: "yokdil", name: "YÖKDİL", color: PLATFORM_EXAMS.find((e) => e.slug === "yokdil")?.color ?? "#5b4fe0" }, tracks, hub: true };
  }
  const exam = await db.examType.findFirst({ where: where.id ? { id: where.id } : { slug: where.slug }, select: { slug: true, name: true, code: true, active: true } });
  if (!exam?.active) return null;
  const yok = isYokdil(exam.code);
  return {
    exam: { slug: exam.slug, name: yok ? "YÖKDİL" : exam.name, color: EXAM_META[exam.code]?.solid ?? "#138a43" } satisfies NavExam,
    tracks: yok ? await yokdilTracks() : [],
    hub: false,
  };
}
async function yokdilTracks() {
  const labels = (await getLocale()) === "en" ? TRACK_LABELS_EN : TRACK_LABELS;
  return (await db.examType.findMany({ where: { code: { in: [...YOKDIL_CODES] }, active: true }, orderBy: { displayOrder: "asc" }, select: { slug: true, code: true } })).map((t) => ({ slug: t.slug, label: labels[t.code as keyof typeof TRACK_LABELS] }));
}
const EXAMS = PLATFORM_EXAMS.map((e) => ({ slug: e.slug, name: e.name, color: e.color }));

/** Speaking practice exists for these exams; the others get Kelime Motoru in its place. */
const SPEAKING: Partial<Record<string, string>> = { IELTS: "/dashboard/speaking-practice/ielts", TOEFL: "/dashboard/speaking-practice/toefl" };

/**
 * The links beyond the subsite's own sections (level test, speaking or words) and the exam's key
 * facts, shown in the sidebar on every page of the exam. Members-only links send visitors to sign up.
 */
async function sidebarExtras(slug: string, signedIn: boolean): Promise<{ extras: SubsiteExtra[]; facts: SubsiteFact[] }> {
  const exam = await getSubsiteExam(slug);
  if (!exam) return { extras: [], facts: [] };
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const member = (href: string) => (signedIn ? href : `/register?next=${encodeURIComponent(href)}`);
  const levelTest = signedIn ? "/seviye-tespit" : hasLiveDiagnostic(exam.code) ? `/seviye-testi/${exam.slug}` : "/seviye-testi";
  const speaking = SPEAKING[exam.code];
  const extras: SubsiteExtra[] = [
    { href: levelTest, label: L("Seviye tespiti", "Level test"), icon: "level" },
    ...(speaking ? [{ href: member(speaking), label: L("Speaking pratiği", "Speaking practice"), icon: "speaking" as const }] : []),
    { href: member("/dashboard/kelime-motoru"), label: L("Kelime Motoru", "Vocabulary Engine"), icon: "words" },
  ];
  const en = (s: string) => (locale === "en" ? STAT_EN[s] ?? s : s);
  const facts = (exam.content?.stats ?? []).map((f) => ({ value: en(f.value), label: en(f.label) }));
  return { extras, facts };
}

/**
 * Exam subsite frame: a sticky left sidebar on desktop and the slim top bar on phones, with the
 * page in the remaining column. Renders the page alone when the exam is unknown.
 */
export async function ExamFrame({ slug, children, contentClassName = "mx-auto w-full max-w-[1100px] px-4 pb-20 pt-8 lg:px-8", topbar = false }: {
  slug: string;
  children: React.ReactNode;
  contentClassName?: string;
  /** Pages with their own left column (the lesson reader's topic list) get the exam menu as a top bar instead of a sidebar. */
  topbar?: boolean;
}) {
  const [nav, viewer] = await Promise.all([loadSubsiteNav({ slug }), getAuthContext()]);
  if (!nav) return <>{children}</>;
  const { extras, facts } = nav.hub ? { extras: [], facts: [] } : await sidebarExtras(slug, Boolean(viewer));
  if (topbar) {
    return (
      <div className="exam-subsite exam-subsite--topbar min-h-[70vh] bg-[color:var(--canvas)]">
        <ExamSubsiteBar exam={nav.exam} exams={EXAMS} tracks={nav.tracks} hideSections={nav.hub} extras={extras} />
        <div className={contentClassName}>
          {viewer ? <div className="mx-auto mb-2 flex max-w-[1680px] justify-end px-4 pt-3 sm:px-6 lg:px-8"><UpgradeButton user={viewer} /></div> : null}
          {children}
        </div>
      </div>
    );
  }
  return (
    <div className="exam-subsite min-h-[70vh] bg-[color:var(--canvas)] lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
      <aside className="exam-subsite-sidebar sticky top-[76px] hidden h-[calc(100vh-76px)] overflow-y-auto border-r border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-6 lg:block">
        <ExamSubsiteSidebar exam={nav.exam} exams={EXAMS} tracks={nav.tracks} hideSections={nav.hub} extras={extras} facts={facts} />
      </aside>
      <div className="min-w-0">
        <div className="lg:hidden">
          <ExamSubsiteBar exam={nav.exam} exams={EXAMS} tracks={nav.tracks} hideSections={nav.hub} extras={extras} />
        </div>
        <div className={contentClassName}>
          {viewer ? <div className="mb-4 flex justify-end"><UpgradeButton user={viewer} /></div> : null}
          {children}
        </div>
      </div>
    </div>
  );
}
