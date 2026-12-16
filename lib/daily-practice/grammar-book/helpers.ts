import type { PracticeQuestion } from "../content";
import type { CommunicationMode, ExtendedGrammarLesson, GrammarChart } from "../learning-types";
import { spreadAnswers } from "../reading/helpers";

export { q } from "../reading/helpers";

/** One chart row: the example sentences, then the explanation that sits beside them. */
export type ChartRow = [examples: string[], note: string];

const plain = (text: string) => text.replaceAll("*", "");

/**
 * Builds a chart-style grammar lesson. The lesson's plain examples are taken from the chart
 * (first correct example of each row) so the catalogue and quiz stay consistent with it.
 */
export function gb(input: {
  id: string; title: string; module: string; canDo: string; task: string;
  rule: string; rows: ChartRow[]; table?: GrammarChart["table"];
  mistake: string; directions: string; questions: PracticeQuestion[]; mode?: CommunicationMode;
}): ExtendedGrammarLesson {
  const correct = input.rows.map(([lines]) => lines.filter(line => !line.startsWith("INCORRECT:")));
  // First correct example from each row, then the rest, so short charts still give three or more examples.
  const ordered = [...correct.map(lines => lines[0]), ...correct.flatMap(lines => lines.slice(1))].filter(Boolean);
  const examples = [...new Set(ordered)].slice(0, 4).map(plain);
  return {
    id: input.id, title: input.title, module: input.module, canDo: input.canDo, goal: input.canDo,
    task: input.task, mode: input.mode ?? "production", rule: input.rule, examples, mistake: input.mistake,
    directions: input.directions,
    chart: { rows: input.rows.map(([lines, note]) => ({ examples: lines, note })), ...(input.table ? { table: input.table } : {}) },
    questions: spreadAnswers(input.id, input.questions),
  };
}
