import "server-only";
import { db } from "@/server/db";
import { resolveSavedTest, type SavedTestInfo } from "@/lib/saved-tests";

/** "Ekle": puts a practice test on the student's Testlerim list (adding twice is harmless). */
export async function saveTest(userId: string, ref: string) {
  if (!resolveSavedTest(ref)) throw new Error("Test bulunamadı.");
  return db.savedTest.upsert({ where: { userId_ref: { userId, ref } }, update: {}, create: { userId, ref } });
}

export function removeSavedTest(userId: string, ref: string) {
  return db.savedTest.deleteMany({ where: { userId, ref } });
}

/** The refs this student has added, so library pages can show "Eklendi". */
export async function savedTestRefs(userId: string | null | undefined): Promise<Set<string>> {
  if (!userId) return new Set();
  const rows = await db.savedTest.findMany({ where: { userId }, select: { ref: true } });
  return new Set(rows.map((r) => r.ref));
}

/** Testlerim, newest first; tests that are no longer released are left out. */
export async function listSavedTests(userId: string, locale: "tr" | "en" = "tr"): Promise<(SavedTestInfo & { savedAt: Date })[]> {
  const rows = await db.savedTest.findMany({ where: { userId }, orderBy: { createdAt: "desc" } });
  return rows.flatMap((r) => {
    const info = resolveSavedTest(r.ref, locale);
    return info ? [{ ...info, savedAt: r.createdAt }] : [];
  });
}
