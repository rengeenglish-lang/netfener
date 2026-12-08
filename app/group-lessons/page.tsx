import Link from "next/link";
import { ChevronDown, ChevronRight, PlayCircle } from "lucide-react";
import { GROUP_EXAM_FILTERS, groupExamFilter, matchesGroupExam, weekRange } from "@/lib/availability";
import { listGroupSlots } from "@/server/services/group-availability.service";
import { listProducts } from "@/server/services/catalog.service";
import { WeekView } from "@/components/availability/WeekView";
import { AvailabilityRefresh } from "@/components/availability/AvailabilityRefresh";
import { GROUP_SECTIONS, GroupCourseCard } from "@/components/catalog/GroupCourseCard";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Online Grup Dersleri",
  description: "Hem sıfırdan başlayanlar hem de puanını artırmak isteyenler için canlı online grup dersleri: hazırlık, destekleyici ve soru & deneme grupları.",
  alternates: { canonical: "/group-lessons" },
};

const LABELS = { yds: "YDS", yokdil: "YÖKDİL", toefl: "TOEFL", ielts: "IELTS", pte: "PTE" } as const;

/**
 * Grup Dersleri: the live group courses by type (hazırlık, destekleyici, soru & deneme) as poster
 * cards with their price, then the weekly timetable of group lessons (#takvim).
 */
export default async function GroupLessonsPage({ searchParams }: { searchParams: Promise<{ week?: string; exam?: string }> }) {
  const { week, exam: requestedExam } = await searchParams;
  const exam = groupExamFilter(requestedExam);
  const { start, end } = weekRange(week);
  const [slots, ...byType] = await Promise.all([
    listGroupSlots(start, end).then((all) => all.filter((slot) => matchesGroupExam(slot.course.product, exam))),
    ...GROUP_SECTIONS.map((s) => listProducts({ category: s.category })),
  ]);
  const sections = GROUP_SECTIONS.map((s, i) => ({ ...s, courses: byType[i] })).filter((s) => s.courses.length);

  return (
    <main className="mx-auto w-full max-w-[1240px] px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <AvailabilityRefresh />
      <nav aria-label="Konum" className="flex items-center justify-center gap-1.5 text-xs text-[color:var(--muted)]">
        <Link href="/" className="hover:underline">Ana Sayfa</Link>
        <span className="grid size-4 place-items-center rounded-full bg-slate-200 text-slate-500"><ChevronRight size={11} aria-hidden="true" /></span>
        <span aria-current="page">Grup Dersleri</span>
      </nav>
      <div className="mx-auto mt-3 h-px w-56 bg-gradient-to-r from-transparent via-slate-300 to-transparent" />
      <header className="mt-6 text-center">
        <h1 className="text-[clamp(34px,4.6vw,52px)] font-extrabold tracking-tight text-[color:var(--brand)]">Online Grup Dersleri</h1>
        <p className="mx-auto mt-3 max-w-[56ch] text-[15px] leading-7 text-[color:var(--muted)]">
          Hem sıfırdan başlayanlar hem de puanını artırmak isteyenler için <b className="text-[color:var(--foreground)]">YDS</b>, <b className="text-[color:var(--foreground)]">YÖKDİL</b>, <b className="text-[color:var(--foreground)]">IELTS</b> ve <b className="text-[color:var(--foreground)]">TOEFL</b>&rsquo;a eksiksiz hazırlayan canlı gruplarımız.
        </p>
      </header>

      {sections.length ? (
        <>
          {/* One bar with each group type; each opens a list of its courses. */}
          <div className="relative z-10 mt-10 grid rounded-xl bg-white shadow-[0_14px_40px_rgb(15_23_42/.08)] dark:bg-[color:var(--surface)] sm:grid-cols-3">
            {sections.map((s, i) => (
              <details key={s.category} className={`group relative ${i ? "border-t border-slate-200 sm:border-l sm:border-t-0" : ""}`}>
                <summary className="flex cursor-pointer list-none items-center justify-center gap-3 px-5 py-6 text-[15px] font-medium text-slate-500 marker:hidden [&::-webkit-details-marker]:hidden dark:text-[color:var(--muted)]">
                  {s.title}
                  <span className="grid size-7 place-items-center rounded-full bg-white shadow-md dark:bg-[color:var(--surface)]"><ChevronDown size={16} aria-hidden="true" className="text-[color:var(--brand)] transition group-open:rotate-180" /></span>
                </summary>
                <ul className="absolute inset-x-3 top-full rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:bg-[color:var(--surface)]">
                  {s.courses.map((c) => (
                    <li key={c.id}><a href={`#kurs-${c.slug}`} className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-white/10">{c.title}</a></li>
                  ))}
                  <li><a href={`#${s.category.toLowerCase()}`} className="block rounded-lg px-3 py-2 text-sm font-bold text-[color:var(--brand)] hover:bg-slate-100 dark:hover:bg-white/10">Tümünü gör</a></li>
                </ul>
              </details>
            ))}
          </div>

          {sections.map((s) => (
            <section key={s.category} id={s.category.toLowerCase()} aria-labelledby={`${s.category}-title`} className="mt-16 scroll-mt-28">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-5">
                <h2 id={`${s.category}-title`} className="text-[clamp(22px,2.4vw,28px)] font-semibold text-slate-500 dark:text-[color:var(--muted)]">{s.title}</h2>
                <Link href="/demo" className="flex items-center gap-2 text-[15px] font-semibold text-indigo-500 hover:underline">
                  <PlayCircle size={22} aria-hidden="true" /> Örnek Dersleri İzle
                </Link>
              </div>
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {s.courses.map((c) => <GroupCourseCard key={c.id} course={c} />)}
              </div>
            </section>
          ))}
        </>
      ) : (
        <p className="mt-10 text-center text-sm text-[color:var(--muted)]">Şu an açık grup yok. Aşağıdaki haftalık takvimden yeni grupları takip edebilirsin.</p>
      )}

      {/* The weekly timetable of group lessons. */}
      <section id="takvim" aria-labelledby="takvim-title" className="mt-20 scroll-mt-28">
        <div className="border-b border-slate-200 pb-5">
          <h2 id="takvim-title" className="text-[clamp(22px,2.4vw,28px)] font-semibold text-slate-500 dark:text-[color:var(--muted)]">Haftalık Ders Takvimi</h2>
          <p className="mt-1 text-sm text-[color:var(--muted)]">Programına uygun saati seç, kontenjanı kontrol et ve yerini ayır.</p>
        </div>
        <nav aria-label="Sınav türü" className="mt-6 grid grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_12px_35px_rgb(var(--shadow-rgb)/.07)] dark:bg-[color:var(--surface)] sm:grid-cols-5">
          {GROUP_EXAM_FILTERS.map((value) => (
            <Link
              key={value}
              href={`/group-lessons?exam=${value}${week ? `&week=${encodeURIComponent(week)}` : ""}#takvim`}
              aria-current={exam === value ? "page" : undefined}
              className={`flex min-h-11 items-center justify-center rounded-xl px-4 py-3 text-sm font-extrabold transition ${exam === value ? "bg-blue-600 text-white shadow-sm" : "text-slate-700 hover:bg-slate-100 dark:text-[color:var(--foreground)]"}`}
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
