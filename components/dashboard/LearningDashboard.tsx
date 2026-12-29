import Link from "next/link";
import { BookOpen, CheckCircle2, CalendarDays, ArrowRight } from "lucide-react";
import { lessonDate, lessonTime } from "@/lib/availability";
import { PrepJourney } from "./PrepJourney";
import { TodayWidget } from "./TodayWidget";
import { CoachingWidget } from "./CoachingWidget";
import { SpeakingClubButton, type SpeakingClubInfo } from "./SpeakingClubButton";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

type ResumeCourse = { id: string; nextLesson: { id: string; title: string } | null } | null;
type NextLesson = { title: string; startsAt: string } | null;

export async function LearningDashboard({
  name,
  userId,
  activeCourseCount,
  completedLessonCount,
  upcomingSessionCount,
  resumeCourse,
  nextLesson,
  speakingClub,
  needsExam = false,
}: {
  name: string;
  userId: string;
  activeCourseCount: number;
  completedLessonCount: number;
  upcomingSessionCount: number;
  resumeCourse: ResumeCourse;
  nextLesson: NextLesson;
  speakingClub: SpeakingClubInfo;
  /** No exam picked yet: the one next step is choosing it. */
  needsExam?: boolean;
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
              : needsExam
                ? L("Çalışma alanınıza hoş geldiniz. Önce hazırlandığınız sınavı seçin; içerikler ve geri sayım ona göre gelsin.", "Welcome to your study space. First choose the exam you are preparing for; content and the countdown follow it.")
                : L("Çalışma alanınıza hoş geldiniz. Konuları keşfedin, hedefinize uygun bir başlangıç yapın.", "Welcome to your study space. Explore the topics and make a start that fits your goal.")}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          {/* Speaking Club only for plans that include it; one main button: the learner's next step. */}
          {speakingClub.included ? <SpeakingClubButton club={speakingClub} /> : null}
          <Link
            href={needsExam ? "/dashboard/sinavlarim" : resumeCourse?.nextLesson ? `/dashboard/courses/${resumeCourse.id}#lesson-${resumeCourse.nextLesson.id}` : "/konu-anlatim"}
            className="primary-button shrink-0"
          >
            {needsExam ? L("Sınavını seç", "Choose your exam") : resumeCourse ? L("Çalışmaya devam et", "Continue studying") : L("Öğrenmeye başla", "Start learning")}
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </header>

      {/* Only counts that mean something: a new learner sees no row of zeros. */}
      {activeCourseCount + completedLessonCount + upcomingSessionCount > 0 ? <div className="grid gap-4 sm:grid-cols-3">
        {[
          { value: activeCourseCount, label: L("Kayıtlı kurs", "Enrolled courses"), icon: BookOpen },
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
      </div> : null}

      <CoachingWidget userId={userId} />
      {needsExam ? null : <PrepJourney userId={userId} />}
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

    </div>
  );
}
