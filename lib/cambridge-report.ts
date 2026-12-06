import { CAMBRIDGE_TESTS, LEVELS } from "@/content/cambridge-tests/registry";
import type { CambridgeLevel } from "@/content/cambridge-tests/types";
import { isYoungLearners, type PartScore } from "@/lib/cambridge-results";

export type ResultInput = {
  id: string; testId: string; level: string; paperId: string; correct: number; total: number;
  shields: number | null; scaleScore: number | null; grade: string | null; parts: PartScore[]; createdAt: Date;
};

export type TrendPoint = { id: string; date: Date; testNo: number; value: number; correct: number; total: number; grade: string | null };

export type PaperReport = {
  paperId: string;
  paperName: string;
  /** "shields" (1–5) for Starters/Movers/Flyers; "scale" (Cambridge English Scale estimate) for Key/Preliminary. */
  measure: "shields" | "scale";
  min: number;
  max: number;
  attempts: TrendPoint[];
  latest: TrendPoint;
  best: TrendPoint;
  /** Change from the first attempt to the latest, in shields or scale points. */
  change: number;
  /** Average share right in each part over the last three attempts, weakest first. */
  parts: { title: string; pct: number }[];
};

export type LevelReport = { level: CambridgeLevel; name: string; colour: string; papers: PaperReport[] };

const SCALE: Record<string, [number, number]> = { key: [100, 150], preliminary: [120, 170] };

/** Groups saved results by level and paper into what Cambridge Raporlarım shows. `rows` must be oldest first. */
export function buildCambridgeReport(rows: ResultInput[]): LevelReport[] {
  return LEVELS.flatMap((lv) => {
    const ofLevel = rows.filter((r) => r.level === lv.id);
    if (!ofLevel.length) return [];
    const young = isYoungLearners(lv.id);
    const paperIds = [...new Set(ofLevel.map((r) => r.paperId))];
    const sample = CAMBRIDGE_TESTS.find((t) => t.level === lv.id);
    const papers = paperIds.map((paperId): PaperReport => {
      const attempts = ofLevel
        .filter((r) => r.paperId === paperId)
        .map((r) => ({
          id: r.id,
          date: r.createdAt,
          testNo: CAMBRIDGE_TESTS.find((t) => t.id === r.testId)?.no ?? 0,
          value: (young ? r.shields : r.scaleScore) ?? 0,
          correct: r.correct,
          total: r.total,
          grade: r.grade,
        }));
      const latest = attempts[attempts.length - 1];
      const best = attempts.reduce((b, a) => (a.value > b.value || (a.value === b.value && a.correct / a.total > b.correct / b.total) ? a : b), attempts[0]);
      const recent = ofLevel.filter((r) => r.paperId === paperId).slice(-3);
      const titles = [...new Set(recent.flatMap((r) => r.parts.map((p) => p.title)))];
      const parts = titles
        .map((title) => {
          const hits = recent.flatMap((r) => r.parts.filter((p) => p.title === title && p.total > 0));
          const right = hits.reduce((n, p) => n + p.correct, 0);
          const all = hits.reduce((n, p) => n + p.total, 0);
          return { title, pct: all ? Math.round((right / all) * 100) : 0 };
        })
        .sort((a, b) => a.pct - b.pct);
      const [min, max] = young ? [0, 5] : SCALE[lv.id] ?? [100, 170];
      return {
        paperId,
        paperName: sample?.papers.find((p) => p.id === paperId)?.name ?? paperId,
        measure: young ? "shields" : "scale",
        min,
        max,
        attempts,
        latest,
        best,
        change: latest.value - attempts[0].value,
        parts,
      };
    });
    return [{ level: lv.id, name: lv.name, colour: lv.colour, papers }];
  });
}
