import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowUpRight, ClipboardCheck, GraduationCap, Languages } from "lucide-react";
import { discountPercent, formatTRY } from "@/lib/pricing";
import { EXAM_META } from "@/lib/exam-types";
import { displayFont } from "@/lib/display-font";
import type { ExamCode } from "@/lib/generated/prisma/enums";
import { t } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";

export type GroupCategory = "PREP_GROUP" | "TRANSLATION_SUPPORT" | "MOCK_CAMP";

export const GROUP_SECTIONS: { category: GroupCategory; title: string; word: string; blurb: string; titleEn: string; wordEn: string; blurbEn: string; icon: typeof GraduationCap }[] = [
  { category: "PREP_GROUP", title: "Hazırlık Grupları", word: "Hazırlık", blurb: "Konu anlatımından sınav gününe, baştan sona hazırlık.", titleEn: "Preparation Groups", wordEn: "Prep", blurbEn: "Full preparation, from lessons to exam day.", icon: GraduationCap },
  { category: "TRANSLATION_SUPPORT", title: "Destekleyici Gruplar", word: "Destek", blurb: "Çeviri ve eksik konular için tamamlayıcı dersler.", titleEn: "Support Groups", wordEn: "Support", blurbEn: "Extra lessons for translation and the topics you are missing.", icon: Languages },
  { category: "MOCK_CAMP", title: "Soru & Deneme Grupları", word: "Soru & Deneme", blurb: "Bol soru, deneme sınavı ve ayrıntılı çözüm.", titleEn: "Question & Mock Groups", wordEn: "Questions & Mocks", blurbEn: "Lots of questions, mock exams and detailed solutions.", icon: ClipboardCheck },
];

const LEVEL_LABEL: Record<string, string> = {
  BEGINNER_TO_ADVANCED: "Sıfırdan İleriye",
  INTERMEDIATE_ADVANCED: "Orta ve İleri Seviye",
  JUNIOR: "Başlangıç",
  SENIOR: "İleri Seviye",
};
const LEVEL_LABEL_EN: Record<string, string> = {
  BEGINNER_TO_ADVANCED: "Beginner to Advanced",
  INTERMEDIATE_ADVANCED: "Intermediate and Advanced",
  JUNIOR: "Beginner",
  SENIOR: "Advanced",
};

export type GroupCourse = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  badgeLabel: string | null;
  level: string | null;
  posterImageUrl: string | null;
  basePrice: unknown;
  salePrice: unknown;
  category: string;
  examType: { name: string; code: ExamCode } | null;
};

/**
 * A group course as an exam card, like the cards in the home hero: the exam's own gradient, its
 * name large and faded behind, the group type in the poster face, level and icon as glass chips;
 * below, the name and the price. A course's own poster image is used when it has one. Courses with
 * no exam take the site's green.
 */
export async function GroupCourseCard({ course }: { course: GroupCourse }) {
  const locale = await getLocale();
  const L = (tr: string, en: string) => t(locale, tr, en);
  const section = GROUP_SECTIONS.find((s) => s.category === course.category) ?? GROUP_SECTIONS[0];
  const meta = course.examType ? EXAM_META[course.examType.code] : undefined;
  const from = meta?.from ?? "var(--brand)";
  const to = meta?.to ?? "var(--brand-strong)";
  const label = meta?.shortLabel ?? course.examType?.name ?? L("İngilizce", "English");
  const Icon = section.icon;
  const percent = discountPercent(String(course.basePrice), String(course.salePrice));
  const level = course.level ? (locale === "en" ? LEVEL_LABEL_EN : LEVEL_LABEL)[course.level] ?? null : null;
  return (
    <Link
      href={`/packages/${course.slug}`}
      id={`kurs-${course.slug}`}
      className="group flex flex-col rounded-[28px] border border-[color:var(--border)] bg-[color:var(--surface)] p-2.5 shadow-[0_14px_40px_rgb(15_23_42/.07)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_26px_60px_rgb(15_23_42/.14)]"
      style={{ "--from": from, "--to": to } as CSSProperties}
    >
      <div className="relative aspect-[5/4] overflow-hidden rounded-[22px] bg-[linear-gradient(150deg,var(--from),var(--to))] p-5 text-white shadow-[inset_0_1px_0_rgb(255_255_255/.35)]">
        {course.posterImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- admin-provided poster URL
          <img src={course.posterImageUrl} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" />
        ) : (
          <>
            {/* The exam's name, huge and faded, leaning out of the corner as on the hero cards. */}
            <span aria-hidden="true" className={`${displayFont.className} pointer-events-none absolute -bottom-6 -right-3 whitespace-nowrap text-[clamp(86px,9vw,120px)] uppercase leading-none opacity-[.12] transition duration-500 group-hover:-translate-x-2 group-hover:opacity-20`}>
              {label.split(" ")[0]}
            </span>
            <div className="relative flex h-full flex-col">
              <div className="flex items-start justify-between gap-3">
                <span className="text-lg font-extrabold tracking-tight">{label}</span>
                <span className="rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-bold backdrop-blur-sm ring-1 ring-white/30">{course.badgeLabel ?? L("Kayıtlar açık", "Enrolment open")}</span>
              </div>
              <p className={`${displayFont.className} mt-auto text-[clamp(30px,3vw,40px)] uppercase leading-[.95]`}>{L(section.word, section.wordEn)}</p>
              {course.subtitle ? <p className="mt-1.5 line-clamp-2 max-w-[30ch] text-[13px] font-medium leading-snug text-white/85">{course.subtitle}</p> : null}
              <div className="mt-4 flex items-center justify-between gap-3">
                {level ? <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold ring-1 ring-white/30 backdrop-blur-sm">{level}</span> : <span />}
                <span className="grid size-10 place-items-center rounded-xl bg-white/20 shadow-[inset_0_1px_0_rgb(255_255_255/.4)] ring-1 ring-white/30 backdrop-blur-sm transition duration-300 group-hover:rotate-6">
                  <Icon size={20} aria-hidden="true" />
                </span>
              </div>
            </div>
          </>
        )}
        {course.posterImageUrl && course.badgeLabel ? (
          <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-slate-900 shadow-sm">{course.badgeLabel}</span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col px-2.5 pb-1.5 pt-4">
        <h3 className="line-clamp-2 text-[15px] font-bold leading-snug text-[color:var(--foreground)]">{course.title}</h3>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <div className="flex items-center gap-2.5">
            {percent > 0 ? <span className="rounded-lg bg-[color:var(--accent-soft)] px-2 py-1 text-xs font-black text-[color:var(--accent-strong)]">−%{percent}</span> : null}
            <div className="leading-tight">
              {percent > 0 ? <del className="block text-xs text-[color:var(--muted)]">{formatTRY(String(course.basePrice))}</del> : null}
              <span className="block text-lg font-extrabold text-[color:var(--foreground)]">{formatTRY(String(course.salePrice))}</span>
            </div>
          </div>
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[color:var(--foreground)] text-[color:var(--surface)] transition duration-300 group-hover:bg-[linear-gradient(150deg,var(--from),var(--to))] group-hover:text-white">
            <ArrowUpRight size={18} aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}
