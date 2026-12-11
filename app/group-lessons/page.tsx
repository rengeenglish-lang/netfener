import Link from "next/link";
import { CalendarDays, ChevronRight, PlayCircle } from "lucide-react";
import { GROUP_EXAM_FILTERS, groupExamFilter, matchesGroupExam, weekRange } from "@/lib/availability";
import { listGroupSlots } from "@/server/services/group-availability.service";
import { listProducts } from "@/server/services/catalog.service";
import { WeekView } from "@/components/availability/WeekView";
import { AvailabilityRefresh } from "@/components/availability/AvailabilityRefresh";
import { GROUP_SECTIONS, GroupCourseCard } from "@/components/catalog/GroupCourseCard";
import { EXAM_META } from "@/lib/exam-types";
import { displayFont } from "@/lib/display-font";
import type { ExamCode } from "@/lib/generated/prisma/enums";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const locale = await getLocale();
  return {
    title: t(locale, "Online Grup Dersleri", "Online Group Lessons"),
    description: t(locale, "Hem sıfırdan başlayanlar hem de puanını artırmak isteyenler için canlı online grup dersleri: hazırlık, destekleyici ve soru & deneme grupları.", "Live online group lessons for beginners and for those who want to raise their score: preparation, support and question & mock groups."),
    alternates: { canonical: "/group-lessons" },
  };
}

const LABELS = { yds: "YDS", yokdil: "YÖKDİL", toefl: "TOEFL", ielts: "IELTS", pte: "PTE" } as const;

/**
 * Grup Dersleri: a poster header with a fan of exam cards, sticky jump links per group type, the
 * live group courses by type as exam cards (like the home hero's) with their price, then the weekly
 * timetable of group lessons (#takvim).
 */
export default async function GroupLessonsPage({ searchParams }: { searchParams: Promise<{ week?: string; exam?: string }> }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const { week, exam: requestedExam } = await searchParams;
  const exam = groupExamFilter(requestedExam);
  const { start, end } = weekRange(week);
  const [slots, ...byType] = await Promise.all([
    listGroupSlots(start, end).then((all) => all.filter((slot) => matchesGroupExam(slot.course.product, exam))),
    ...GROUP_SECTIONS.map((s) => listProducts({ category: s.category })),
  ]);
  const sections = GROUP_SECTIONS.map((s, i) => ({ ...s, courses: byType[i] })).filter((s) => s.courses.length);

  const examCodes = [...new Set(sections.flatMap((s) => s.courses.map((c) => c.examType?.code)).filter((c): c is ExamCode => Boolean(c && EXAM_META[c])))];
  const fan = (examCodes.length >= 3 ? examCodes : (["IELTS", "YDS", "TOEFL"] as ExamCode[])).slice(0, 4);
  const total = sections.reduce((n, s) => n + s.courses.length, 0);

  return (
    <main className="mx-auto w-full max-w-[1240px] px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <AvailabilityRefresh />
      <nav aria-label="Konum" className="flex items-center gap-1.5 text-xs text-[color:var(--muted)]">
        <Link href="/" className="hover:underline">Ana Sayfa</Link>
        <ChevronRight size={12} aria-hidden="true" />
        <span aria-current="page">Grup Dersleri</span>
      </nav>

      {/* Header: a poster headline on the left, a small fan of exam cards on the right (as in the home hero). */}
      <header className="relative mt-4 grid items-center gap-10 overflow-hidden rounded-[36px] border border-[color:var(--border)] bg-[radial-gradient(ellipse_at_70%_30%,var(--surface),var(--canvas)_70%)] px-6 py-10 sm:px-10 lg:grid-cols-[1.25fr_1fr] lg:py-14">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[color:var(--border)] bg-[color:var(--surface)] px-3 py-1 text-xs font-bold text-[color:var(--foreground)]">
            <span className="size-2 animate-pulse rounded-full bg-[color:var(--accent)]" aria-hidden="true" /> {L("Canlı · Online", "Live · Online")}
          </span>
          <h1 className={`${displayFont.className} mt-4 text-[clamp(44px,6.4vw,84px)] uppercase leading-[.92] tracking-tight text-[color:var(--foreground)]`}>
            {locale === "en" ? <>Online group<br /><span className="text-[color:var(--brand)] dark:text-[color:var(--brand-ink)]">lessons</span></> : <><span lang="en">Online</span> grup<br /><span className="text-[color:var(--brand)] dark:text-[color:var(--brand-ink)]">dersleri</span></>}
          </h1>
          <p className="mt-4 max-w-[50ch] text-[15px] leading-7 text-[color:var(--muted)]">
            {locale === "en" ? <>Our live groups prepare you fully for <b className="text-[color:var(--foreground)]">YDS</b>, <b className="text-[color:var(--foreground)]">YÖKDİL</b>, <b className="text-[color:var(--foreground)]">IELTS</b> and <b className="text-[color:var(--foreground)]">TOEFL</b>, whether you are starting from zero or want to raise your score.</> : <>Hem sıfırdan başlayanlar hem de puanını artırmak isteyenler için <b className="text-[color:var(--foreground)]">YDS</b>, <b className="text-[color:var(--foreground)]">YÖKDİL</b>, <b className="text-[color:var(--foreground)]">IELTS</b> ve <b className="text-[color:var(--foreground)]">TOEFL</b>&rsquo;a eksiksiz hazırlayan canlı gruplarımız.</>}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href="#gruplar" className="primary-button">{L("Grupları incele", "See the groups")}</a>
            <a href="#takvim" className="secondary-button inline-flex items-center gap-2"><CalendarDays size={17} aria-hidden="true" /> {L("Haftalık takvim", "Weekly timetable")}</a>
          </div>
        </div>
        <div aria-hidden="true" className="relative mx-auto hidden h-64 w-full max-w-[380px] sm:block">
          {fan.map((code, i) => {
            const m = EXAM_META[code];
            const mid = (fan.length - 1) / 2;
            return (
              <div
                key={code}
                className="absolute top-6 flex aspect-[.72] w-[38%] flex-col justify-between rounded-2xl p-3.5 text-white shadow-[0_18px_34px_rgb(0_0_0/.18),inset_0_1px_0_rgb(255_255_255/.35)]"
                style={{ left: `${8 + i * (56 / Math.max(fan.length - 1, 1))}%`, transform: `rotate(${(i - mid) * 9}deg) translateY(${Math.abs(i - mid) * 14}px)`, background: `linear-gradient(150deg, ${m.from}, ${m.to})`, zIndex: i }}
              >
                <b className="text-sm font-extrabold">{m.shortLabel.split(" ")[0]}</b>
                <span className={`${displayFont.className} text-4xl uppercase leading-none opacity-20`}>{m.shortLabel.split(" ")[0]}</span>
              </div>
            );
          })}
        </div>
      </header>

      {sections.length ? (
        <>
          {/* Jump links for each group type, kept in view while scrolling. */}
          <nav id="gruplar" aria-label={L("Grup türleri", "Group types")} className="sticky top-20 z-20 mt-8 flex scroll-mt-28 gap-2 overflow-x-auto rounded-full border border-[color:var(--border)] bg-[color:var(--surface)]/90 p-1.5 shadow-[0_10px_30px_rgb(15_23_42/.06)] backdrop-blur">
            {sections.map((s) => {
              const Icon = s.icon;
              return (
                <a key={s.category} href={`#${s.category.toLowerCase()}`} className="flex flex-1 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-bold text-[color:var(--foreground)] transition hover:bg-[color:var(--brand-soft)]">
                  <Icon size={17} aria-hidden="true" className="text-[color:var(--brand)] dark:text-[color:var(--accent)]" />
                  {L(s.title, s.titleEn)}
                  <span className="rounded-full bg-[color:var(--canvas)] px-2 py-0.5 text-[11px] text-[color:var(--muted)]">{s.courses.length}</span>
                </a>
              );
            })}
          </nav>
          <p className="sr-only">{total} grup kursu</p>

          {sections.map((s) => {
            const Icon = s.icon;
            return (
              <section key={s.category} id={s.category.toLowerCase()} aria-labelledby={`${s.category}-title`} className="mt-14 scroll-mt-40">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <span className="grid size-12 shrink-0 rotate-[-6deg] place-items-center rounded-2xl bg-[linear-gradient(150deg,var(--brand),var(--brand-strong))] text-white shadow-[0_10px_22px_rgb(0_0_0/.15),inset_0_1px_0_rgb(255_255_255/.3)] dark:bg-[linear-gradient(150deg,var(--accent),var(--brand))]">
                      <Icon size={22} aria-hidden="true" />
                    </span>
                    <div>
                      <h2 id={`${s.category}-title`} className={`${displayFont.className} text-[clamp(26px,3vw,36px)] uppercase leading-none tracking-tight text-[color:var(--foreground)]`}>{L(s.title, s.titleEn)}</h2>
                      <p className="mt-1 text-sm text-[color:var(--muted)]">{L(s.blurb, s.blurbEn)}</p>
                    </div>
                  </div>
                  <Link href="/demo" className="flex items-center gap-2 rounded-full border border-[color:var(--border)] px-4 py-2 text-sm font-bold text-[color:var(--brand)] transition hover:bg-[color:var(--brand-soft)] dark:text-[color:var(--brand-ink)]">
                    <PlayCircle size={18} aria-hidden="true" /> {L("Örnek dersleri izle", "Watch sample lessons")}
                  </Link>
                </div>
                <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {s.courses.map((c) => <GroupCourseCard key={c.id} course={c} />)}
                </div>
              </section>
            );
          })}
        </>
      ) : (
        <p className="mt-10 text-center text-sm text-[color:var(--muted)]">{L("Şu an açık grup yok. Aşağıdaki haftalık takvimden yeni grupları takip edebilirsin.", "There are no open groups right now. Follow new groups in the weekly timetable below.")}</p>
      )}

      {/* The weekly timetable of group lessons. */}
      <section id="takvim" aria-labelledby="takvim-title" className="mt-20 scroll-mt-28">
        <div>
          <h2 id="takvim-title" className={`${displayFont.className} text-[clamp(26px,3vw,36px)] uppercase leading-none tracking-tight text-[color:var(--foreground)]`}>{L("Haftalık Ders Takvimi", "Weekly Timetable")}</h2>
          <p className="mt-1 text-sm text-[color:var(--muted)]">{L("Programına uygun saati seç, kontenjanı kontrol et ve yerini ayır.", "Pick a time that suits your schedule, check the places and save yours.")}</p>
        </div>
        <nav aria-label={L("Sınav türü", "Exam type")} className="mt-6 grid grid-cols-3 gap-2 rounded-2xl border border-[color:var(--border)] bg-white p-2 shadow-[0_12px_35px_rgb(var(--shadow-rgb)/.07)] dark:bg-[color:var(--surface)] sm:grid-cols-5">
          {GROUP_EXAM_FILTERS.map((value) => (
            <Link
              key={value}
              href={`/group-lessons?exam=${value}${week ? `&week=${encodeURIComponent(week)}` : ""}#takvim`}
              aria-current={exam === value ? "page" : undefined}
              className={`flex min-h-11 items-center justify-center rounded-xl px-4 py-3 text-sm font-extrabold transition ${exam === value ? "bg-[color:var(--brand)] text-white shadow-sm dark:bg-[color:var(--accent)] dark:text-[color:var(--on-accent)]" : "text-slate-700 hover:bg-slate-100 dark:text-[color:var(--foreground)]"}`}
            >
              {LABELS[value]}
            </Link>
          ))}
        </nav>
        <WeekView week={week} slots={slots} exam={exam} />
      </section>
    </main>
  );
}
