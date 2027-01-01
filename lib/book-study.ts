/** Shared shapes and checks for study marks in the online book reader. */
export type MarkColour = "y" | "g" | "b" | "p";
export type WordMark = { w: string; c?: MarkColour; u?: true; n?: string };
export type PageStudy = { marks: Record<string, WordMark>; note: string | null };

export const MAX_WORD_NOTE = 300;
export const MAX_PAGE_NOTE = 2000;
export const MAX_MARKS_PER_PAGE = 400;

/** Keeps only well-formed marks, so a page row can never hold anything else. */
export function cleanMarks(raw: unknown): Record<string, WordMark> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out: Record<string, WordMark> = {};
  for (const [index, value] of Object.entries(raw as Record<string, unknown>).slice(0, MAX_MARKS_PER_PAGE)) {
    if (!/^\d{1,4}$/.test(index) || !value || typeof value !== "object") continue;
    const v = value as Record<string, unknown>;
    if (typeof v.w !== "string" || !v.w || v.w.length > 60) continue;
    const mark: WordMark = { w: v.w };
    if (v.c === "y" || v.c === "g" || v.c === "b" || v.c === "p") mark.c = v.c;
    if (v.u === true) mark.u = true;
    if (typeof v.n === "string" && v.n.trim()) mark.n = v.n.slice(0, MAX_WORD_NOTE);
    if (mark.c || mark.u || mark.n) out[index] = mark;
  }
  return out;
}
