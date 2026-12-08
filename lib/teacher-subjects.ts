import { EXAM_CARDS } from "@/lib/exam-picks";
import type { SubjectGroup } from "@/components/auth/SubjectPicker";

/** The choices on the teacher sign-up: Netfener's exams and every College Board AP exam. */
export function teacherSubjectGroups(apNames: string[]): SubjectGroup[] {
  return [
    { label: "Netfener sınavları", options: [...EXAM_CARDS.map((c) => c.name), "PTE"] },
    { label: "College Board AP", options: apNames },
  ];
}
