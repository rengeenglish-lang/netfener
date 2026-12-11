import Link from "next/link";
import { BookOpen, CheckCircle2, CalendarDays, ArrowRight, ClipboardList, Shield, TrendingUp } from "lucide-react";
import { lessonDate, lessonTime } from "@/lib/availability";
import { PrepJourney } from "./PrepJourney";
import { TodayWidget } from "./TodayWidget";
import { CoachingWidget } from "./CoachingWidget";
import { SpeakingClubButton, type SpeakingClubInfo } from "./SpeakingClubButton";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

type ResumeCourse = { id: string; nextLesson: { id: string; title: string } | null } | null;
type NextLesson = { title: string; startsAt: string } | null;

const QUICK_ACTIONS = (L: (tr: string, en: string) => string) => [
  { href: "/dashboard/books", label: L("Kitaplarım", "My books"), icon: BookOpen },
  { href: "/dashboard/practice", label: L("Pratik Sorular", "Practice questions"), icon: ClipboardList },
  { href: "/dashboard/progress", label: L("İlerlemeyi Gör", "See progress"), icon: TrendingUp },
  { href: "/dashboard/cambridge-raporlarim", label: L("Cambridge Raporlarım", "My Cambridge reports"), icon: Shield },
  { href: "/dashboard/lessons", label: L("Derslerim", "My courses"), icon: BookOpen },
];

export async function LearningDashboard({
  name,
  userId,
  activeCourseCount,
  completedLessonCount,
  upcomingSessionCount,
  resumeCourse,
  nextLesson,
  speakingClub,
}: {
  name: string;
  userId: string;
  activeCourseCount: number;
  completedLessonCount: number;
  upcomingSessionCount: number;
  resumeCourse: ResumeCourse;
  nextLesson: NextLesson;
  speakingClub: SpeakingClubInfo;
}) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  return (
    <div className="space-y-7">
      <header className="learning-welcome">
        <div>
          <p className="eyebrow">{L("SİZİN ÖĞRENME YOLCULUĞUNUZ", "YOUR LEARNING JOURNEY")}</p>
          <h1 className="page-title">{L("Merhaba", "Hello")}, {name.split(" ")[0]}.</h1>
          <p className="mt-4 text-sm leading-7 text-blue-100">
            {resumeCourse
              ? L("Küçük adımlar, düzenli ilerleme. Çalışmanıza kaldığınız yerden devam edin.", "Small steps, steady progress. Pick up where you left off.")
              : L("Çalışma alanınıza hoş geldiniz. Konuları keşfedin, hedefinize uygun bir başlangıç yapın.", "Welcome to your study space. Explore the topics and make a start that fits your goal.")}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <SpeakingClubButton club={speakingClub} />
          <Link
            href={resumeCourse?.nextLesson ? `/dashboard/courses/${resumeCourse.id}#lesson-${resumeCourse.nextLesson.id}` : "/konu-anlatim"}
            className="primary-button shrink-0"
          >
            {resumeCourse ? L("Çalışmaya devam et", "Continue studying") : L("Öğrenmeye başla", "Start learning")}
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { value: activeCourseCount, label: L("Aktif kurs", "Active courses"), icon: BookOpen },
          { value: completedLessonCount, label: L("Tamamlanan ders", "Lessons completed"), icon: CheckCircle2 },
          { value: upcomingSessionCount, label: L("Yaklaşan canlı ders", "Upcoming live lessons"), icon: CalendarDays },
        ].map(({ value, label, icon: Icon }) => (
          <div key={label} className="learning-stat">
            <div className="learning-icon">
              <Icon size={23} aria-hidden="true" />
            </div>
            <div>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          </div>
        ))}
      </div>

      <CoachingWidget userId={userId} />
      <PrepJourney userId={userId} />
      <TodayWidget userId={userId} />

      {nextLesson ? (
        <Link href="/dashboard/live-sessions" className="dashboard-panel flex items-center justify-between gap-4 transition hover:border-[color:var(--accent)]">
          <div>
            <p className="eyebrow">{L("Yaklaşan Ders", "Upcoming lesson")}</p>
            <p className="mt-1 text-sm font-bold text-[color:var(--foreground)]">
              {lessonDate(new Date(nextLesson.startsAt), locale)} · {lessonTime(new Date(nextLesson.startsAt), locale)} — {nextLesson.title}
            </p>
          </div>
          <ArrowRight size={18} className="shrink-0 text-[color:var(--accent)]" aria-hidden="true" />
        </Link>
      ) : null}

      <section aria-labelledby="quick-actions-title">
        <p id="quick-actions-title" className="eyebrow">{L("Hızlı Erişim", "Quick access")}</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {QUICK_ACTIONS(L).map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="focus-ring flex items-center gap-3 rounded-xl border border-[color:var(--border)] p-4 font-bold text-[color:var(--foreground)] transition hover:border-[color:var(--accent)] hover:bg-[color:var(--brand-soft)]"
            >
              <Icon size={20} className="text-[color:var(--accent)]" aria-hidden="true" />
              {label}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
