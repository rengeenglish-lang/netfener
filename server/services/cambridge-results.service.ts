import "server-only";
import { db } from "@/server/db";
import { findCambridgeTest } from "@/content/cambridge-tests/registry";
import type { Answers } from "@/lib/cambridge-marking";
import { scoreCambridgePaper, type PartScore } from "@/lib/cambridge-results";
import { hasAddedEsolLevel } from "@/server/services/esol.service";

/** Saves a finished paper, marked on the server. Writing-only papers (no scored items) are not stored. */
export async function saveCambridgeResult(userId: string, testId: string, paperId: string, answers: Answers) {
  const test = findCambridgeTest(testId);
  const paper = test?.papers.find((p) => p.id === paperId);
  if (!test || !paper) throw new Error("Test bulunamadı.");
  if (!(await hasAddedEsolLevel(userId, test.level))) throw new Error("Önce seviyenin bütün testlerini hesabına ekle.");
  const score = scoreCambridgePaper(test, paper, answers);
  if (!score.total) return null;
  return db.cambridgeResult.create({
    data: { userId, testId, level: test.level, paperId, correct: score.correct, total: score.total, shields: score.shields, scaleScore: score.scaleScore, grade: score.grade, parts: score.parts },
  });
}

export type CambridgeResultRow = {
  id: string; testId: string; level: string; paperId: string; correct: number; total: number;
  shields: number | null; scaleScore: number | null; grade: string | null; parts: PartScore[]; createdAt: Date;
};

/** Every saved Cambridge result for this student, oldest first (the order the charts read them in). */
export async function listCambridgeResults(userId: string): Promise<CambridgeResultRow[]> {
  const rows = await db.cambridgeResult.findMany({ where: { userId }, orderBy: { createdAt: "asc" } });
  return rows.map((r) => ({ ...r, parts: (r.parts as PartScore[]) ?? [] }));
}
