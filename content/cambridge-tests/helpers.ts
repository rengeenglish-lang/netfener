import type { Task } from "./types";

/** Pure paper helpers; this module does not import the test registry or question data. */
/** Gaps in a text, written {1}, {2} … */
export function gapNumbers(paragraphs: string[]) {
  return [...paragraphs.join("\n").matchAll(/\{(\d+)\}/g)].map((m) => Number(m[1]));
}

/** Scored items in one task (writing is self-checked, so it scores nothing). */
export function taskItems(task: Task): number {
  switch (task.kind) {
    case "word-bank":
      return task.answers.length + (task.titleQuestion ? 1 : 0);
    case "cloze-mc":
      return task.gaps.length;
    case "open-cloze":
      return task.answers.length;
    case "gapped-text":
      return task.answers.length;
    case "writing":
      return 0;
    case "listen-colour":
      return task.items.length + (task.writes?.length ?? 0);
    default:
      return task.items.length;
  }
}

export const normalise = (s: string) => s.toLowerCase().replace(/[’']/g, "'").replace(/[.!?,]/g, "").replace(/\s+/g, " ").trim();

/** Young learners' results are given in shields (1–5) per paper. */
export function shields(share: number) {
  if (share >= 0.9) return 5;
  if (share >= 0.75) return 4;
  if (share >= 0.6) return 3;
  if (share >= 0.4) return 2;
  return 1;
}

/** A rough practice estimate on the Cambridge English Scale for Key and Preliminary. */
export function scaleEstimate(level: "key" | "preliminary", share: number) {
  if (level === "key") {
    const score = Math.round(100 + share * 50);
    const grade = score >= 140 ? "Grade A (B1)" : score >= 133 ? "Grade B (A2)" : score >= 120 ? "Grade C (A2)" : "A1 level";
    return { score, grade };
  }
  const score = Math.round(120 + share * 50);
  const grade = score >= 160 ? "Grade A (B2)" : score >= 153 ? "Grade B (B1)" : score >= 140 ? "Grade C (B1)" : "A2 level";
  return { score, grade };
}
