import type { PracticeLevel, PracticeQuestion } from "../content";
import type { ExtendedGrammarLesson } from "../learning-types";
import { spreadAnswers } from "../reading/helpers";
import { fg, type Step } from "../grammar-book/guides/helpers";

/** A question written with the correct answer first; positions are spread when the lesson is built. */
export const qq = (prompt: string, correct: string, distractors: [string, string, string], explanation: string): PracticeQuestion =>
  ({ prompt, options: [correct, ...distractors], answer: 0, explanation });

/** Builds one added grammar lesson with its form guide and ten questions. */
export function grammar(level: PracticeLevel) {
  const prefix = level.toLowerCase();
  return (id: string, title: string, module: string, canDo: string, task: string, rule: string, examples: string[], mistake: string,
    guide: { steps: Step[]; remember: string[]; table?: string[][] }, questions: PracticeQuestion[]): ExtendedGrammarLesson => {
    const fullId = `${prefix}-more-${id}`;
    return {
      id: fullId, title, module, canDo: canDo.startsWith("I can ") ? canDo : `I can ${canDo}`, goal: canDo, task, mode: "production",
      rule, examples, mistake, guide: fg(guide.steps, guide.remember, guide.table), questions: spreadAnswers(fullId, questions),
    };
  };
}
