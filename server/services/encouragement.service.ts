import "server-only";
import { db } from "@/server/db";
import { dayKey } from "@/lib/engagement";
import { notify } from "@/server/services/notifications.service";
import { buildPraise, EMPTY_PRAISE_COUNTS, totalPraiseItems, type PraiseCounts } from "@/lib/encouragement/messages";

const DAY_MS = 24 * 60 * 60 * 1000;
/** Every two days; a little slack so a cron that runs a few minutes early still sends. */
const WINDOW_MS = 2 * DAY_MS;
const GAP_MS = 2 * DAY_MS - 2 * 60 * 60 * 1000;
const LOG_KIND = "PRAISE";

/**
 * Daily cron step: every student who finished something in the last two days (a study-plan task,
 * a Kelime Motoru set test, a topic lesson, a test or mock, an assignment, a recorded lesson,
 * writing or speaking, or a day of English practice) and who has not been praised in the last two
 * days gets one encouraging notification ("Mükemmel iş çıkardın Mutlu, böyle devam et!") that
 * also says what they did. In-app plus push for students who turned push on.
 */
export async function runEncouragementCron(now = new Date()) {
  const since = new Date(now.getTime() - WINDOW_MS);
  const range = { gte: since, lte: now };
  const fromDay = dayKey(since);

  const [tasks, wordTests, topicLessons, diagnostics, denemes, ap, cambridge, placements, practiceDays, assignments, lessons, writing, speaking, recent] = await Promise.all([
    db.studyTask.groupBy({ by: ["userId"], where: { status: "DONE", completedAt: range }, _count: { _all: true } }),
    db.lexiconSetTest.findMany({ where: { createdAt: range }, select: { userId: true, score: true, total: true } }),
    db.topicLessonProgress.groupBy({ by: ["userId"], where: { completedAt: range }, _count: { _all: true } }),
    db.diagnosticAttempt.findMany({ where: { status: "COMPLETED", completedAt: range }, select: { userId: true, kind: true } }),
    db.onlineDenemeAttempt.groupBy({ by: ["userId"], where: { status: "COMPLETED", completedAt: range }, _count: { _all: true } }),
    db.apAttempt.groupBy({ by: ["userId"], where: { submittedAt: range }, _count: { _all: true } }),
    db.cambridgeResult.groupBy({ by: ["userId"], where: { createdAt: range }, _count: { _all: true } }),
    db.englishPlacement.groupBy({ by: ["userId"], where: { createdAt: range }, _count: { _all: true } }),
    db.practiceDay.groupBy({ by: ["userId"], where: { day: { gte: fromDay }, xp: { gt: 0 } }, _count: { _all: true } }),
    db.practiceSubmission.findMany({ where: { submittedAt: range }, select: { enrollment: { select: { userId: true } } } }),
    db.lessonProgress.findMany({ where: { completedAt: range }, select: { enrollment: { select: { userId: true } } } }),
    db.writingFeedback.groupBy({ by: ["userId"], where: { createdAt: range }, _count: { _all: true } }),
    db.ieltsSpeakingSubmission.groupBy({ by: ["userId"], where: { submittedAt: range }, _count: { _all: true } }),
    db.emailLog.findMany({ where: { kind: LOG_KIND, createdAt: { gte: new Date(now.getTime() - GAP_MS) } }, select: { to: true } }),
  ]);

  const byUser = new Map<string, PraiseCounts>();
  const add = (userId: string | null | undefined, field: keyof PraiseCounts, n = 1) => {
    if (!userId || n <= 0) return;
    const counts = byUser.get(userId) ?? { ...EMPTY_PRAISE_COUNTS };
    counts[field] += n;
    byUser.set(userId, counts);
  };
  for (const row of tasks) add(row.userId, "tasks", row._count._all);
  for (const row of wordTests) {
    add(row.userId, "wordTests");
    if (row.total > 0 && row.score >= row.total) add(row.userId, "perfectWordTests");
  }
  for (const row of topicLessons) add(row.userId, "topicLessons", row._count._all);
  for (const row of diagnostics) add(row.userId, row.kind === "MOCK_EXAM" ? "mocks" : "tests");
  for (const row of denemes) add(row.userId, "mocks", row._count._all);
  for (const row of ap) add(row.userId, "mocks", row._count._all);
  for (const row of cambridge) add(row.userId, "tests", row._count._all);
  for (const row of placements) add(row.userId, "tests", row._count._all);
  for (const row of practiceDays) add(row.userId, "practiceDays", row._count._all);
  for (const row of assignments) add(row.enrollment.userId, "assignments");
  for (const row of lessons) add(row.enrollment.userId, "lessons");
  for (const row of writing) add(row.userId, "writing", row._count._all);
  for (const row of speaking) add(row.userId, "speaking", row._count._all);

  const praisedRecently = new Set(recent.map((row) => row.to));
  const candidates = [...byUser.keys()].filter((id) => !praisedRecently.has(id) && totalPraiseItems(byUser.get(id)!) > 0);
  if (candidates.length === 0) return { candidates: 0, sent: 0 };

  const students = await db.user.findMany({ where: { id: { in: candidates }, role: "STUDENT", isActive: true }, select: { id: true, name: true } });
  const today = dayKey(now);
  let sent = 0;
  for (const student of students) {
    try {
      // One log row per student and day: a second run of the cron the same day never repeats it.
      await db.emailLog.create({ data: { key: `praise:${student.id}:${today}`, kind: LOG_KIND, to: student.id } });
    } catch (error) {
      if ((error as { code?: string }).code === "P2002") continue;
      throw error;
    }
    const praise = buildPraise({ name: student.name, counts: byUser.get(student.id)!, seed: `${student.id}:${today}` });
    await notify(student.id, { category: "COACHING", title: praise.title, body: praise.body, href: "/dashboard/progress", en: praise.en });
    sent++;
  }
  return { candidates: candidates.length, sent };
}
