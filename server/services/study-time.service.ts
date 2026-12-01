import "server-only";
import { db } from "@/server/db";
import { creditedInterval, retentionStart, splitStudyDays, type StudyCategory } from "@/lib/study-time";

export async function recordStudyTime(userId: string, report: { id: string; category: StudyCategory; path: string; start: number; end: number; seconds: number }, now = new Date()) {
  return db.$transaction(async tx => {
    // Existing user row serializes the first report too, across all tabs/devices/categories.
    await tx.$queryRaw`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`;
    const clock = await tx.studyClock.findUnique({ where: { userId } });
    const interval = creditedInterval(report.start, report.end, report.seconds, clock?.lastEnd.getTime() ?? null, now.getTime());
    if (!interval) return { credited: 0 };
    const previous = await tx.studySession.findUnique({ where: { userId_id: { userId, id: report.id } } });
    if (previous && (previous.path !== report.path || previous.category !== report.category)) return { credited: 0 };
    // No client-supplied user, duration totals or historical dates are accepted.
    if (interval.seconds > 0 || !previous) {
      await tx.studySession.upsert({ where: { userId_id: { userId, id: report.id } },
        create: { id: report.id, userId, category: report.category, path: report.path, startedAt: new Date(interval.start), lastActiveAt: new Date(interval.end), seconds: interval.seconds },
        update: { seconds: { increment: interval.seconds }, lastActiveAt: new Date(interval.end) } });
    }
    if (!clock || interval.end > clock.lastEnd.getTime()) await tx.studyClock.upsert({ where: { userId }, create: { userId, lastEnd: new Date(interval.end) }, update: { lastEnd: new Date(interval.end) } });
    for (const row of splitStudyDays(interval.start, interval.end)) {
      await tx.dailyStudyTime.upsert({ where: { userId_day_category: { userId, day: row.day, category: report.category } },
        create: { userId, day: row.day, category: report.category, seconds: row.seconds }, update: { seconds: { increment: row.seconds } } });
    }
    return { credited: interval.seconds };
  });
}

export async function pruneStudyTime(now = new Date()) {
  const cutoff = retentionStart(now);
  // Session timestamps are instants; daily keys are dates in Istanbul.
  const instant = new Date(cutoff.getTime() - 3 * 3600_000);
  return db.$transaction([
    db.dailyStudyTime.deleteMany({ where: { day: { lt: cutoff } } }),
    db.studySession.deleteMany({ where: { startedAt: { lt: instant } } }),
    db.studyClock.deleteMany({ where: { lastEnd: { lt: instant } } }),
  ]);
}

export async function studyTimeHistory(userId: string, page: number) {
  const cutoff = retentionStart();
  const days = await db.dailyStudyTime.groupBy({ by: ["day"], where: { userId, day: { gte: cutoff } }, _sum: { seconds: true }, orderBy: { day: "desc" }, skip: (page - 1) * 30, take: 31 });
  const dates = days.slice(0, 30).map(d => d.day);
  const [categories, sessions] = await Promise.all([
    db.dailyStudyTime.findMany({ where: { userId, day: { in: dates } }, select: { day: true, category: true, seconds: true } }),
    db.studySession.findMany({ where: { userId, startedAt: { gte: new Date(cutoff.getTime() - 3 * 3600_000) } }, orderBy: [{ startedAt: "desc" }, { id: "desc" }], skip: (page - 1) * 30, take: 31, select: { id: true, startedAt: true, lastActiveAt: true, category: true, seconds: true, path: true } }),
  ]);
  return { days, categories, sessions };
}
