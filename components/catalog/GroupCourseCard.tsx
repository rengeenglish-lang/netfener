import Link from "next/link";
import type { CSSProperties } from "react";
import { ClipboardCheck, GraduationCap, Languages } from "lucide-react";
import { discountPercent, formatTRY } from "@/lib/pricing";
import { EXAM_META } from "@/lib/exam-types";
import type { ExamCode } from "@/lib/generated/prisma/enums";

export type GroupCategory = "PREP_GROUP" | "TRANSLATION_SUPPORT" | "MOCK_CAMP";

export const GROUP_SECTIONS: { category: GroupCategory; title: string; word: string; colour: string; icon: typeof GraduationCap }[] = [
  { category: "PREP_GROUP", title: "Hazırlık Grupları", word: "HAZIRLIK", colour: "#6d28d9", icon: GraduationCap },
  { category: "TRANSLATION_SUPPORT", title: "Destekleyici Gruplar", word: "DESTEKLEYİCİ GRUP", colour: "#f97316", icon: Languages },
  { category: "MOCK_CAMP", title: "Soru & Deneme Grupları", word: "SORU & DENEME", colour: "#0369a1", icon: ClipboardCheck },
];

const LEVEL_LABEL: Record<string, string> = {
  BEGINNER_TO_ADVANCED: "Sıfırdan İleriye",
  INTERMEDIATE_ADVANCED: "Orta ve İleri Seviye",
  JUNIOR: "Başlangıç",
  SENIOR: "İleri Seviye",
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
 * A group course as a poster card: badge, exam pill, the group type in large letters, a short
 * slogan and the level in the corner; then the name and the price with its discount. A course's own
 * poster image is used when it has one.
 */
export function GroupCourseCard({ course }: { course: GroupCourse }) {
  const section = GROUP_SECTIONS.find((s) => s.category === course.category) ?? GROUP_SECTIONS[0];
  const colour = course.examType ? EXAM_META[course.examType.code]?.solid ?? section.colour : section.colour;
  const Icon = section.icon;
  const percent = discountPercent(String(course.basePrice), String(course.salePrice));
  const level = course.level ? LEVEL_LABEL[course.level] ?? null : null;
  return (
    <Link
      href={`/packages/${course.slug}`}
      id={`kurs-${course.slug}`}
      className="group flex flex-col rounded-3xl bg-white p-3.5 shadow-[0_18px_45px_rgb(15_23_42/.08)] transition hover:-translate-y-1 hover:shadow-[0_24px_55px_rgb(15_23_42/.14)] dark:bg-[color:var(--surface)]"
      style={{ "--poster": colour } as CSSProperties}
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl" style={{ background: `linear-gradient(160deg, color-mix(in srgb, ${colour} 14%, white) 0%, color-mix(in srgb, ${colour} 32%, white) 100%)` }}>
        {course.posterImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- admin-provided poster URL
          <img src={course.posterImageUrl} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" />
        ) : (
          <>
            <Icon aria-hidden="true" strokeWidth={1.25} className="absolute -right-6 bottom-6 size-[62%] text-[color:var(--poster)] opacity-25 transition group-hover:scale-105" />
            <div className="absolute inset-x-0 top-[17%] px-0">
              <span className="inline-block rounded-r-full py-1.5 pl-5 pr-7 text-[clamp(15px,1.6vw,20px)] font-black uppercase tracking-tight text-white" style={{ background: colour }}>
                {(course.examType && EXAM_META[course.examType.code]?.shortLabel) ?? course.examType?.name ?? "İngilizce"}
              </span>
              <p className="mt-2 px-5 text-[clamp(20px,2.2vw,28px)] font-black uppercase leading-none tracking-tight text-slate-900">{section.word}</p>
              {course.subtitle ? <p className="mt-2 line-clamp-2 px-5 text-sm font-bold italic text-slate-800">&ldquo;{course.subtitle}&rdquo;</p> : null}
            </div>
            {level ? (
              <div className="absolute bottom-0 left-0 flex h-[34%] w-[62%] items-center rounded-tr-[999px] pl-5 pr-8 text-white" style={{ background: colour }}>
                <span className="text-[clamp(18px,1.9vw,24px)] font-extrabold leading-tight">{level}</span>
              </div>
            ) : null}
          </>
        )}
        <span className="absolute left-2.5 top-2.5 rounded-md bg-white px-2 py-0.5 text-xs font-bold text-slate-900 shadow-sm">{course.badgeLabel ?? "Hemen Katıl 🔥"}</span>
      </div>
      <h3 className="mt-4 min-h-12 px-1 text-[15px] font-bold leading-snug text-slate-600 dark:text-[color:var(--muted)]">{course.title}</h3>
      <div className="mt-2 flex items-center gap-3 border-t border-slate-200 px-1 pt-3">
        {percent > 0 ? <span className="rounded-lg bg-red-500 px-2 py-2 text-sm font-black text-white">%{percent}</span> : null}
        <div className="leading-tight">
          {percent > 0 ? <del className="block text-sm text-slate-400">{formatTRY(String(course.basePrice))}</del> : null}
          <span className="block text-xl font-extrabold text-slate-600 dark:text-[color:var(--foreground)]">{formatTRY(String(course.salePrice))}</span>
        </div>
      </div>
    </Link>
  );
}
