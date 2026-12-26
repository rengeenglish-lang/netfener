import "server-only";
import { AP_HOME } from "@/lib/ap";
import { cache } from "react";
import { db } from "@/server/db";
import { KIDS_HOME } from "@/lib/kids";
import { isKidsOnlyAccount } from "@/server/services/kids-account.service";
import { chooseFreePlan, hasChosenPlan } from "@/server/services/plan-choice.service";
import { EXAM_META } from "@/lib/exam-types";
import { EXAM_LANDING_CONTENT } from "@/lib/exam-landing";
import { examFamilyForCode } from "@/lib/diagnostics/exam-family";
import { buildSkills, subsiteHref } from "@/lib/exam-subsite";

/** The exam behind /exams/{slug}, with its family, colour and landing copy. Null when unknown or inactive. */
export const getSubsiteExam = cache(async (slug: string) => {
  const exam = await db.examType.findUnique({ where: { slug } });
  if (!exam || !exam.active) return null;
  return {
    ...exam,
    family: examFamilyForCode(exam.code),
    color: EXAM_META[exam.code]?.solid ?? "#138a43",
    content: EXAM_LANDING_CONTENT[exam.code] ?? null,
  };
});
export type SubsiteExam = NonNullable<Awaited<ReturnType<typeof getSubsiteExam>>>;

/** Topics with lesson counts, plus this user's completed lessons for the exam (none when signed out). */
export async function getExamTopicsWithProgress(examTypeId: string, userId?: string) {
  const topics = await db.examTopic.findMany({
    where: { examTypeId },
    orderBy: { displayOrder: "asc" },
    select: { id: true, slug: true, name: true, category: true, skillsTested: true, description: true, questionCount: true, lessons: { select: { id: true, title: true }, orderBy: { position: "asc" } } },
  });
  const done = userId
    ? new Set(
        (await db.topicLessonProgress.findMany({
          where: { userId, completedAt: { not: null }, topicLesson: { topic: { examTypeId } } },
          select: { topicLessonId: true },
        })).map((p) => p.topicLessonId),
      )
    : new Set<string>();
  return topics.map((t) => ({
    ...t,
    lessons: t.lessons.map((l) => ({ ...l, done: done.has(l.id) })),
    lessonCount: t.lessons.length,
    completed: t.lessons.filter((l) => done.has(l.id)).length,
  }));
}

/** Real per-skill numbers for the exam home: topics, lessons and (signed in) completed lessons. */
export function skillProgress(topics: Awaited<ReturnType<typeof getExamTopicsWithProgress>>) {
  return buildSkills(topics).map((skill) => {
    const matched = topics.filter((t) => skill.topicIds.includes(t.id));
    const lessons = matched.reduce((n, t) => n + t.lessonCount, 0);
    const completed = matched.reduce((n, t) => n + t.completed, 0);
    return { ...skill, topics: matched.length, lessons, completed, percent: lessons ? Math.round((completed / lessons) * 100) : 0 };
  });
}

export async function countExamPractice(exam: SubsiteExam) {
  const scope = { isActive: true, examFamily: exam.family, OR: [{ examTypeId: exam.id }, { examTypeId: null }] };
  const [practice, mockSets] = await Promise.all([
    db.diagnosticQuestion.count({ where: { ...scope, mockSetNumber: null } }),
    db.diagnosticQuestion.findMany({ where: { ...scope, mockSetNumber: { not: null } }, distinct: ["mockSetNumber"], select: { mockSetNumber: true } }),
  ]);
  return { practice, mockSets: mockSets.length };
}

/** Where a student lands after signing in: their active exam's subsite, or the dashboard to pick one. */
/** Staff land in the admin panel; teachers who teach AP exams go straight to their AP area. */
export async function staffLandingPath(user: { id: string; role: string }) {
  // Level 3 admins run the AP section only: their home is the AP admin dashboard.
  if (user.role === "AP_ADMIN") return "/admin/ap";
  if (user.role === "TEACHER" && (await db.userApExam.findFirst({ where: { userId: user.id }, select: { userId: true } }))) return "/admin/ap";
  return "/admin";
}

export async function studentLandingPath(userId: string) {
  // Everyone is on the free plan; only AP-track students start outside Netfener.
  const viewer = await db.user.findUnique({ where: { id: userId }, select: { id: true, role: true, familyOwnerId: true, planChosenAt: true } });
  // A teacher applicant waiting for approval sees the application's status first.
  if (await db.teacherApplication.findFirst({ where: { userId, status: "PENDING" }, select: { userId: true } })) return "/dashboard/ogretmen-basvurusu";
  if (viewer && !(await hasChosenPlan(viewer))) {
    // The AP track needs no Netfener plan: AP-only students go straight to their AP mocks.
    if (await db.userApExam.findFirst({ where: { userId }, select: { userId: true } })) return AP_HOME;
    await chooseFreePlan(userId);
  }
  // Kids accounts (only Cambridge English materials) always go to Çocuk Alanı; with anything else too, the main dashboard.
  if (viewer && (await isKidsOnlyAccount(viewer))) return KIDS_HOME;
  const goal = await db.examGoal.findFirst({ where: { userId, isActive: true }, orderBy: { createdAt: "desc" }, select: { examType: { select: { slug: true, active: true } } } });
  return goal?.examType.active ? subsiteHref(goal.examType.slug) : "/dashboard";
}
