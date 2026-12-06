import { scaleEstimate, shields, taskItems } from "@/content/cambridge-tests/registry";
import type { CambridgeTest, Paper } from "@/content/cambridge-tests/types";
import { mark, type Answers } from "@/lib/cambridge-marking";

export type PartScore = { title: string; kind: string; correct: number; total: number };
export type PaperScore = { correct: number; total: number; shields: number | null; scaleScore: number | null; grade: string | null; parts: PartScore[] };

export const isYoungLearners = (level: string) => level === "starters" || level === "movers" || level === "flyers";

/** Marks a finished paper exactly as the test screen does: shields for young learners, a scale estimate for Key/Preliminary. */
export function scoreCambridgePaper(test: CambridgeTest, paper: Paper, answers: Answers): PaperScore {
  const parts = paper.parts.map((pt, p) => {
    const marks = mark(pt.task, p, answers, test.title);
    return { title: pt.title, kind: pt.task.kind, correct: marks.filter((m) => m.ok).length, total: taskItems(pt.task) };
  });
  const correct = parts.reduce((n, p) => n + p.correct, 0);
  const total = parts.reduce((n, p) => n + p.total, 0);
  const share = total ? correct / total : 0;
  if (!total) return { correct, total, shields: null, scaleScore: null, grade: null, parts };
  if (isYoungLearners(test.level)) return { correct, total, shields: shields(share), scaleScore: null, grade: null, parts };
  const est = scaleEstimate(test.level as "key" | "preliminary", share);
  return { correct, total, shields: null, scaleScore: est.score, grade: est.grade, parts };
}

/** Answers arrive from the browser: keep only well-formed "<part>:<item>" keys with short string values. */
export function cleanAnswers(raw: unknown): Answers | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const entries = Object.entries(raw as Record<string, unknown>);
  if (entries.length > 400) return null;
  const out: Answers = {};
  for (const [k, v] of entries) {
    if (!/^\d{1,2}:[a-z]{0,2}\d{0,3}$/.test(k) || typeof v !== "string" || v.length > 4000) return null;
    out[k] = v;
  }
  return out;
}
