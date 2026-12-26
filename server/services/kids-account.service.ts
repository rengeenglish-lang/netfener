import "server-only";
import { db } from "@/server/db";

/**
 * Pages under the student dashboard a kids-only account may still open: its Cambridge report and
 * the account pages (profile, devices, family). Everything else sends it back to Çocuk Alanı.
 */
export const KIDS_ALLOWED_DASHBOARD_PATHS = ["/dashboard/cambridge-raporlarim", "/dashboard/profile", "/dashboard/cihazlar", "/dashboard/aile"];

export const kidsMayOpen = (path: string) => KIDS_ALLOWED_DASHBOARD_PATHS.some((p) => path === p || path.startsWith(p + "/"));

/**
 * A kids account: a student whose only materials are Cambridge English (Çocuk Alanı) tests. They
 * always go to Çocuk Alanı and never to the main dashboard. As soon as they also have something
 * else (AP, IELTS/TOEFL/... exams, an exam goal, other saved tests, courses or group classes) the
 * main dashboard is their home again.
 */
export async function isKidsOnlyAccount(user: { id: string; role: string }) {
  if (user.role !== "STUDENT") return false;
  const userId = user.id;
  const [cambridge, other] = await Promise.all([
    db.savedTest.count({ where: { userId, ref: { startsWith: "cambridge:" } } }),
    Promise.all([
      db.savedTest.count({ where: { userId, NOT: { ref: { startsWith: "cambridge:" } } } }),
      db.userApExam.count({ where: { userId } }),
      db.apCourseStudent.count({ where: { studentId: userId } }),
      db.userExamInterest.count({ where: { userId, NOT: { examCode: "ESOL" } } }),
      db.examGoal.count({ where: { userId, isActive: true } }),
      db.enrollment.count({ where: { userId } }),
      db.cohortEnrollment.count({ where: { studentId: userId } }),
      db.groupLessonEnrollment.count({ where: { studentId: userId } }),
    ]).then((counts) => counts.reduce((a, b) => a + b, 0)),
  ]);
  return cambridge > 0 && other === 0;
}
