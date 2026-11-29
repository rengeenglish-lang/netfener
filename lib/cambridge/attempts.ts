import { z } from "zod";
import { findCambridgeTest } from "@/content/cambridge-tests/registry";
import { scorePaper } from "./scoring";

export const attemptInput = z.object({
  testId: z.string().max(80), paperId: z.string().max(40), attemptKey: z.uuid(),
  answers: z.record(z.string().regex(/^\d{1,2}:(?:\d{1,3}|c\d{1,3}|w|t)$/), z.string().max(15000))
    .refine(a => Object.keys(a).length <= 200 && JSON.stringify(a).length <= 100000),
});
export function prepareAttempt(input: unknown) {
  const parsed = attemptInput.parse(input);
  const test = findCambridgeTest(parsed.testId);
  const paper = test?.papers.find(p => p.id === parsed.paperId);
  if (!test || !paper) throw new Error("Unknown test or paper");
  const result = scorePaper(paper, parsed.answers, test.title);
  return { ...parsed, title: test.title, paperName: paper.name, level: test.level, correct: result.correct, total: result.total, result };
}
