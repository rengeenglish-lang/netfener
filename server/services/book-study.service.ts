import "server-only";
import { db } from "@/server/db";
import { cleanMarks, MAX_PAGE_NOTE, type PageStudy } from "@/lib/book-study";

/** Everything the learner marked in one book, plus where they stopped and their bookmarks. */
export async function loadBookStudy(userId: string, bookSlug: string) {
  const [pages, state] = await Promise.all([
    db.bookPageStudy.findMany({ where: { userId, bookSlug }, select: { page: true, marks: true, note: true } }),
    db.bookReadingState.findUnique({ where: { userId_bookSlug: { userId, bookSlug } }, select: { lastPage: true, bookmarks: true } }),
  ]);
  const byPage: Record<number, PageStudy> = {};
  for (const p of pages) byPage[p.page] = { marks: cleanMarks(p.marks), note: p.note };
  return { pages: byPage, lastPage: state?.lastPage ?? 0, bookmarks: state?.bookmarks ?? [] };
}

export async function savePageStudy(userId: string, bookSlug: string, page: number, input: { marks: unknown; note: string | null }) {
  const marks = cleanMarks(input.marks);
  const note = input.note?.trim() ? input.note.slice(0, MAX_PAGE_NOTE) : null;
  // An empty page leaves no row behind.
  if (!Object.keys(marks).length && !note) {
    await db.bookPageStudy.deleteMany({ where: { userId, bookSlug, page } });
    return;
  }
  await db.bookPageStudy.upsert({
    where: { userId_bookSlug_page: { userId, bookSlug, page } },
    create: { userId, bookSlug, page, marks, note },
    update: { marks, note },
  });
}

export async function saveReadingState(userId: string, bookSlug: string, input: { lastPage?: number; bookmarks?: number[] }) {
  const lastPage = input.lastPage !== undefined ? Math.max(0, Math.min(5000, Math.trunc(input.lastPage))) : undefined;
  const bookmarks = input.bookmarks ? [...new Set(input.bookmarks.map((n) => Math.trunc(n)).filter((n) => n >= 0 && n <= 5000))].sort((a, b) => a - b).slice(0, 200) : undefined;
  await db.bookReadingState.upsert({
    where: { userId_bookSlug: { userId, bookSlug } },
    create: { userId, bookSlug, lastPage: lastPage ?? 0, bookmarks: bookmarks ?? [] },
    update: { ...(lastPage !== undefined ? { lastPage } : {}), ...(bookmarks ? { bookmarks } : {}) },
  });
}

/** Notes written in books, newest first, for the tool rail's notes panel. */
export async function recentBookNotes(userId: string, take = 20) {
  const rows = await db.bookPageStudy.findMany({ where: { userId }, orderBy: { updatedAt: "desc" }, take, select: { bookSlug: true, page: true, marks: true, note: true } });
  return rows.flatMap((r) => {
    const marks = cleanMarks(r.marks);
    const items: { bookSlug: string; page: number; word: string | null; note: string | null; colour: string | null }[] = [];
    if (r.note) items.push({ bookSlug: r.bookSlug, page: r.page, word: null, note: r.note, colour: null });
    for (const m of Object.values(marks)) items.push({ bookSlug: r.bookSlug, page: r.page, word: m.w, note: m.n ?? null, colour: m.c ?? null });
    return items;
  });
}
