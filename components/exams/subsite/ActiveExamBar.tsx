import { PLATFORM_EXAMS } from "@/lib/platform";
import { ExamSubsiteBar } from "./ExamSubsiteBar";
import { loadSubsiteNav } from "./ExamFrame";

/**
 * Mobile exam navigation for learning pages. Desktop already has a persistent sidebar.
 * It hides itself on pages that are not part of an exam section.
 */
export async function ActiveExamBar({ examTypeId, wrapperClassName }: { examTypeId: string; wrapperClassName?: string }) {
  const nav = await loadSubsiteNav({ id: examTypeId });
  if (!nav) return null;
  return (
    <ExamSubsiteBar
      sharedOnly
      wrapperClassName={`lg:hidden ${wrapperClassName ?? ""}`}
      exam={nav.exam}
      exams={PLATFORM_EXAMS.map((e) => ({ slug: e.slug, name: e.name, color: e.color }))}
      tracks={nav.tracks}
    />
  );
}
