import "server-only";
import { db } from "@/server/db";
import { DEFAULT_TIMEZONE, addDays, dayKey, dayKeyToDate, weekStartOf } from "@/lib/coaching/time";
import { getChatThread, countUnreadForStudent } from "@/server/services/chat.service";
import { recentBookNotes } from "@/server/services/book-study.service";
import { findNetfenerEbook } from "@/lib/netfener-ebooks";

/**
 * Data for the student's tool rail (the icon column on the right of every page): today's tasks,
 * teacher homework, the word notebook, reading notes and messages. Each panel loads when opened.
 */

async function todayFor(userId: string) {
  const profile = await db.coachingProfile.findUnique({ where: { userId }, select: { timezone: true } });
  return dayKey(new Date(), profile?.timezone ?? DEFAULT_TIMEZONE);
}

export type RailTask = { id: string; title: string; kind: string; minutes: number; status: "PLANNED" | "DONE" | "SKIPPED"; href: string | null; fromTeacher: boolean };

/** How many of today's tasks are still open, for the badge on the tasks icon. */
export async function openTasksToday(userId: string) {
  const today = await todayFor(userId);
  return db.studyTask.count({ where: { userId, date: dayKeyToDate(today), status: "PLANNED" } });
}

export async function railTasks(userId: string) {
  const today = await todayFor(userId);
  const weekStart = weekStartOf(today);
  const [hasPlan, tasks, week] = await Promise.all([
    db.coachingProfile.findUnique({ where: { userId }, select: { enabled: true } }).then((p) => Boolean(p?.enabled)),
    db.studyTask.findMany({ where: { userId, date: dayKeyToDate(today) }, orderBy: { position: "asc" }, select: { id: true, title: true, kind: true, minutes: true, status: true, href: true, prescriptionId: true } }),
    db.studyTask.groupBy({ by: ["status"], where: { userId, date: { gte: dayKeyToDate(weekStart), lt: dayKeyToDate(addDays(weekStart, 7)) } }, _count: true }),
  ]);
  const weekTotal = week.reduce((n, g) => n + g._count, 0);
  const weekDone = week.find((g) => g.status === "DONE")?._count ?? 0;
  return {
    hasPlan: hasPlan || tasks.length > 0,
    tasks: tasks.map((t): RailTask => ({ id: t.id, title: t.title, kind: t.kind, minutes: t.minutes, status: t.status, href: t.href, fromTeacher: Boolean(t.prescriptionId) })),
    todayDone: tasks.filter((t) => t.status === "DONE").length,
    weekDone,
    weekTotal,
  };
}

/** Teacher homework: tasks from a teacher's plan, open ones (overdue first) then the last done. */
export async function railHomework(userId: string) {
  const today = await todayFor(userId);
  const rows = await db.studyTask.findMany({
    where: { userId, prescriptionId: { not: null }, date: { gte: dayKeyToDate(addDays(today, -21)) } },
    orderBy: [{ date: "asc" }, { position: "asc" }],
    select: { id: true, title: true, detail: true, kind: true, minutes: true, status: true, href: true, date: true },
    take: 80,
  });
  const todayDate = dayKeyToDate(today).getTime();
  const open = rows.filter((r) => r.status === "PLANNED").map((r) => ({ ...r, overdue: r.date.getTime() < todayDate, isToday: r.date.getTime() === todayDate }));
  const done = rows.filter((r) => r.status === "DONE").slice(-5).reverse();
  return {
    open: open.map((r) => ({ id: r.id, title: r.title, detail: r.detail, kind: r.kind, minutes: r.minutes, href: r.href, date: r.date.toISOString(), overdue: r.overdue, isToday: r.isToday })),
    done: done.map((r) => ({ id: r.id, title: r.title, date: r.date.toISOString() })),
  };
}

/** The word notebook: the student's flashcards by state, the words marked in Kelime Motoru, and the newest cards. */
export async function railWords(userId: string) {
  const now = new Date();
  const [cards, due, hard, mastered, known, learning, recent] = await Promise.all([
    db.vocabCard.count({ where: { userId } }),
    db.vocabCard.count({ where: { userId, masteredAt: null, dueAt: { lte: now } } }),
    db.vocabCard.count({ where: { userId, masteredAt: null, lapses: { gt: 0 } } }),
    db.vocabCard.count({ where: { userId, masteredAt: { not: null } } }),
    db.lexiconWordState.count({ where: { userId, status: "KNOWN" } }),
    db.lexiconWordState.count({ where: { userId, status: "LEARNING" } }),
    db.vocabCard.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 5, select: { id: true, term: true, meaning: true } }),
  ]);
  return { cards, due, hard, mastered, known, learning, recent };
}

export type RailNote = { key: string; word: string; note: string | null; colour: string | null; place: "reading" | "story"; level: string };

/** Highlights and notes from İngilizce pratik reading passages and stories, newest passage first. */
export async function railNotes(userId: string) {
  const rows = await db.practiceProgress.findMany({
    where: { userId, OR: [{ key: { startsWith: "notes:reading:" } }, { key: { startsWith: "notes:story:" } }] },
    orderBy: { updatedAt: "desc" },
    take: 30,
    select: { key: true, value: true },
  });
  const notes: RailNote[] = [];
  for (const row of rows) {
    const [, place, level] = row.key.split(":");
    if (!row.value || typeof row.value !== "object" || Array.isArray(row.value)) continue;
    for (const [pos, a] of Object.entries(row.value as Record<string, { w?: unknown; c?: unknown; n?: unknown }>)) {
      if (typeof a?.w !== "string") continue;
      notes.push({ key: `${row.key}:${pos}`, word: a.w, note: typeof a.n === "string" && a.n.trim() ? a.n : null, colour: typeof a.c === "string" ? a.c : null, place: place === "story" ? "story" : "reading", level: level ?? "" });
    }
  }
  // Written notes first, then plain highlights.
  notes.sort((a, b) => Number(Boolean(b.note)) - Number(Boolean(a.note)));
  const books = (await recentBookNotes(userId, 15)).slice(0, 30).map((n) => ({ ...n, title: findNetfenerEbook(n.bookSlug)?.title ?? n.bookSlug }));
  return { total: notes.length + books.length, notes: notes.slice(0, 40), books };
}

/** The last few messages with the Netfener team. */
export async function railMessages(userId: string) {
  const [thread, unread] = await Promise.all([getChatThread(userId), countUnreadForStudent(userId)]);
  const last = thread.slice(-8);
  return {
    unread,
    waiting: thread.length > 0 && !thread[thread.length - 1].fromStaff,
    messages: last.map((m) => ({ id: m.id, body: m.body, fromStaff: m.fromStaff, senderName: m.senderName, createdAt: m.createdAt.toISOString() })),
  };
}
