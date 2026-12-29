import { Award, BookOpen, GraduationCap, Headphones, Languages, Monitor, School } from "lucide-react";

export const PLATFORM_EXAMS = [
  { slug: "ielts", name: "IELTS", description: "Reading, Listening, Writing ve Speaking", descriptionEn: "Reading, Listening, Writing and Speaking", color: "#0f9b8e", soft: "#e2f7f5", icon: Headphones },
  { slug: "toefl", name: "TOEFL", description: "Akademik İngilizce ve güncel iBT formatı", descriptionEn: "Academic English and the current iBT format", color: "#3b6fed", soft: "#e8eefe", icon: GraduationCap },
  { slug: "yds", name: "YDS", description: "Kelime, gramer, çeviri ve paragraf", descriptionEn: "Vocabulary, grammar, translation and reading", color: "#f5590b", soft: "#feece1", icon: BookOpen },
  { slug: "yokdil", name: "YÖKDİL", description: "Sosyal, Sağlık ve Fen Bilimleri", descriptionEn: "Social, Health and Natural Sciences", color: "#5b4fe0", soft: "#eceafd", icon: Languages },
  { slug: "pte", name: "PTE", description: "Bilgisayar tabanlı akademik İngilizce", descriptionEn: "Computer-based academic English", color: "#c2367a", soft: "#fce8f2", icon: Monitor },
] as const;

/**
 * Every exam Netfener prepares for, as listed on the homepage (picker, counter, hero text): the five
 * exam areas plus Cambridge (ESOL) for children and College Board AP / Pre-AP. One list, so the
 * homepage never names a different set of exams in different places.
 */
export const HOME_EXAMS = [
  ...PLATFORM_EXAMS.map((e) => ({ slug: e.slug as string, name: e.name as string, description: e.description as string, descriptionEn: e.descriptionEn as string, icon: e.icon, href: `/exams/${e.slug}` })),
  { slug: "esol", name: "Cambridge (ESOL)", description: "Çocuklar için Starters'tan Preliminary'ye", descriptionEn: "For children, from Starters to Preliminary", icon: Award, href: "/esol" },
  { slug: "ap", name: "AP", description: "College Board AP ve Pre-AP dersleri", descriptionEn: "College Board AP and Pre-AP courses", icon: School, href: "/ap" },
];

/**
 * "yokdil" is an umbrella card, not a real ExamType slug (YÖKDİL is split into 3 branch exam
 * types with their own slugs) — /konu-anlatim and /packages have no umbrella entry to filter by,
 * so route those two through the branch picker instead of a query string that silently matches
 * nothing. /group-lessons genuinely supports "yokdil" as a filter value, so it's left as-is.
 */
export function examLearningHref(slug: string) { return slug === "yokdil" ? "/exams/yokdil#exam-sections" : `/konu-anlatim?exam=${slug}`; }
export function examGroupHref(slug: string) { return `/group-lessons?exam=${slug}#takvim`; }
export function examResourcesHref(slug: string) { return slug === "yokdil" ? "/exams/yokdil#exam-sections" : `/kaynaklar/konu-konu/${slug}`; }
